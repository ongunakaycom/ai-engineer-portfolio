import type { AuthUser, RegisterRequest } from "@portfolio/shared";
import bcrypt from "bcryptjs";
import type { AppConfig } from "../../config/env";
import type { Db } from "../../db/database";
import { createId, createOpaqueToken, hashToken } from "../../lib/crypto";
import {
  AppError,
  disposableEmail,
  emailNotVerified,
  invalidCredentials,
  invalidResetToken,
  invalidVerificationToken,
  validationError,
} from "../../lib/errors";
import { hashPassword, verifyPassword } from "../../lib/password";
import { addHours } from "../../lib/time";
import { assertAcceptableEmail, normalizeEmail } from "../../security/email";
import type { EmailService } from "../../services/email/types";
import type { Logger } from "../../lib/logger";
import type { SessionMeta, SessionRecord } from "./session";
import { SessionService, toAuthUser, type UserRow } from "./session";

export interface AuthResult {
  user: AuthUser;
  session: SessionRecord;
}

export interface RegisterResult {
  user: AuthUser;
  devVerificationUrl?: string;
  /** True only when the verification email was actually handed to an SMTP server. */
  emailDelivered: boolean;
}

interface VerificationRow extends UserRow {
  verification_id: string;
  verification_expires_at: string;
}

interface PasswordResetRow extends UserRow {
  reset_id: string;
  reset_expires_at: string;
}

export class AuthService {
  private readonly dummyHash: string;

  constructor(
    private readonly db: Db,
    private readonly config: AppConfig,
    private readonly sessions: SessionService,
    private readonly emailService: EmailService,
    private readonly logger: Logger,
  ) {
    // Equalises timing when an email address does not exist.
    this.dummyHash = bcrypt.hashSync("invalid-password-placeholder", config.bcryptRounds);
  }

  async register(
    input: RegisterRequest,
    meta: SessionMeta = {},
  ): Promise<RegisterResult> {
    const email = normalizeEmail(input.email);
    this.assertEmailPolicy(email);

    const existing = this.findUserByEmail(email);
    if (existing) {
      throw new AppError({
        statusCode: 409,
        code: "EMAIL_ALREADY_REGISTERED",
        message: existing.email_verified_at
          ? "An account with this email already exists. Sign in instead."
          : "An account with this email is pending verification. Resend the verification email to continue.",
      });
    }

    const now = new Date();
    const passwordHash = await hashPassword(input.password, this.config.bcryptRounds);
    const userId = createId();
    const name = input.name?.trim() ? input.name.trim().slice(0, 80) : null;

    this.db
      .prepare(
        `INSERT INTO users (id, email, name, password_hash, email_verified_at, created_at, updated_at)
         VALUES (?, ?, ?, ?, NULL, ?, ?)`,
      )
      .run(userId, email, name, passwordHash, now.toISOString(), now.toISOString());

    const verification = await this.issueVerificationToken(userId, name, now);
    this.audit("user.registered", userId, { email }, meta.ip);

    return {
      user: toAuthUser({
        id: userId,
        email,
        name,
        password_hash: passwordHash,
        email_verified_at: null,
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
      }),
      ...(verification.devUrl ? { devVerificationUrl: verification.devUrl } : {}),
      emailDelivered: verification.emailDelivered,
    };
  }

  async verifyEmail(token: string, meta: SessionMeta = {}): Promise<AuthResult> {
    const tokenHash = hashToken(token.trim());
    const row = this.db
      .prepare(
        `SELECT t.id AS verification_id, t.expires_at AS verification_expires_at,
                u.id, u.email, u.name, u.password_hash, u.email_verified_at, u.created_at, u.updated_at
         FROM email_verification_tokens t
         JOIN users u ON u.id = t.user_id
         WHERE t.token_hash = ? AND t.consumed_at IS NULL`,
      )
      .get(tokenHash) as VerificationRow | undefined;

    if (!row) throw invalidVerificationToken();
    if (new Date(row.verification_expires_at).getTime() <= Date.now()) {
      throw invalidVerificationToken();
    }

    // Re-check the domain in case the blocklist policy changed after signup.
    this.assertEmailPolicy(row.email);

    const now = new Date();
    const result = this.db.transaction(() => {
      const updated = this.db
        .prepare(
          `UPDATE users SET email_verified_at = ?, updated_at = ?
           WHERE id = ? AND email_verified_at IS NULL`,
        )
        .run(now.toISOString(), now.toISOString(), row.id);

      this.db
        .prepare(
          "UPDATE email_verification_tokens SET consumed_at = ? WHERE user_id = ? AND consumed_at IS NULL",
        )
        .run(now.toISOString(), row.id);

      return { newlyVerified: updated.changes === 1 };
    })();

    const userRow = this.findUserById(row.id);
    if (!userRow) throw invalidVerificationToken();

    if (result.newlyVerified) {
      this.audit("user.verified", row.id, { email: row.email }, meta.ip);
      await this.notifySignup(userRow, meta);
    }

    const session = this.sessions.create(row.id, meta);
    return { user: toAuthUser(userRow), session };
  }

  async resendVerification(emailInput: string): Promise<void> {
    const email = normalizeEmail(emailInput);
    const user = this.findUserByEmail(email);
    if (!user || user.email_verified_at) return;

    await this.issueVerificationToken(user.id, user.name, new Date());
    this.audit("user.verification_resent", user.id, { email }, null);
  }

  /**
   * Always resolves without revealing whether the address exists. A reset link
   * is only generated and emailed for a known account.
   */
  async requestPasswordReset(emailInput: string): Promise<void> {
    const email = normalizeEmail(emailInput);
    const user = this.findUserByEmail(email);
    // Unverified accounts cannot sign in yet; they belong in the verification flow.
    if (!user || !user.email_verified_at) return;

    const now = new Date();
    const token = createOpaqueToken(32);
    const expiresAt = addHours(now, this.config.passwordResetTokenTtlHours);

    this.db
      .prepare(
        "UPDATE password_reset_tokens SET consumed_at = ? WHERE user_id = ? AND consumed_at IS NULL",
      )
      .run(now.toISOString(), user.id);

    this.db
      .prepare(
        `INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at, consumed_at, created_at)
         VALUES (?, ?, ?, ?, NULL, ?)`,
      )
      .run(createId(), user.id, hashToken(token), expiresAt.toISOString(), now.toISOString());

    this.audit("user.password_reset_requested", user.id, { email }, null);

    const resetUrl = `${this.config.appOrigin}/reset-password?token=${encodeURIComponent(token)}`;
    try {
      await this.emailService.sendPasswordResetEmail({
        to: user.email,
        name: user.name,
        resetUrl,
        expiresAt,
      });
    } catch (error) {
      // Keep the response generic; a failed send must not leak account state.
      this.logger.error(
        {
          err: error,
          userId: user.id,
          emailMode: this.config.emailDeliveryMode,
          smtpHost: this.config.smtpHost ?? null,
        },
        "Password reset email was not delivered.",
      );
    }
  }

  async resetPassword(
    tokenInput: string,
    password: string,
    meta: SessionMeta = {},
  ): Promise<void> {
    const tokenHash = hashToken(tokenInput.trim());
    const row = this.db
      .prepare(
        `SELECT t.id AS reset_id, t.expires_at AS reset_expires_at,
                u.id, u.email, u.name, u.password_hash, u.email_verified_at, u.created_at, u.updated_at
         FROM password_reset_tokens t
         JOIN users u ON u.id = t.user_id
         WHERE t.token_hash = ? AND t.consumed_at IS NULL`,
      )
      .get(tokenHash) as PasswordResetRow | undefined;

    if (!row || new Date(row.reset_expires_at).getTime() <= Date.now()) {
      throw invalidResetToken();
    }

    const passwordHash = await hashPassword(password, this.config.bcryptRounds);
    const now = new Date();

    this.db.transaction(() => {
      this.db
        .prepare("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?")
        .run(passwordHash, now.toISOString(), row.id);

      this.db
        .prepare(
          "UPDATE password_reset_tokens SET consumed_at = ? WHERE user_id = ? AND consumed_at IS NULL",
        )
        .run(now.toISOString(), row.id);
    })();

    // A password change invalidates every existing session for the account.
    this.sessions.revokeAllForUser(row.id);
    this.audit("user.password_reset", row.id, { email: row.email }, meta.ip);
  }

  async login(
    emailInput: string,
    password: string,
    meta: SessionMeta = {},
  ): Promise<AuthResult> {
    const email = normalizeEmail(emailInput);
    const user = this.findUserByEmail(email);

    if (!user) {
      await verifyPassword(password, this.dummyHash);
      this.audit("auth.login_failed", null, { reason: "unknown_email" }, meta.ip);
      throw invalidCredentials();
    }

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      this.audit("auth.login_failed", user.id, { reason: "bad_password" }, meta.ip);
      throw invalidCredentials();
    }

    if (!user.email_verified_at) {
      throw emailNotVerified(
        "Verify your email address before signing in. You can request a new verification email.",
      );
    }

    this.sessions.deleteExpired();
    const session = this.sessions.create(user.id, meta);
    this.audit("auth.login", user.id, {}, meta.ip);
    return { user: toAuthUser(user), session };
  }

  logout(token: string, userId?: string | null): void {
    this.sessions.revoke(token);
    if (userId) this.audit("auth.logout", userId, {}, null);
  }

  resolveSession(token: string): AuthUser | null {
    return this.sessions.resolve(token);
  }

  findUserByEmail(email: string): UserRow | undefined {
    return this.db
      .prepare("SELECT * FROM users WHERE email = ?")
      .get(normalizeEmail(email)) as UserRow | undefined;
  }

  findUserById(id: string): UserRow | undefined {
    return this.db.prepare("SELECT * FROM users WHERE id = ?").get(id) as UserRow | undefined;
  }

  private assertEmailPolicy(email: string): void {
    try {
      assertAcceptableEmail(email, {
        extraDisposableDomains: new Set(this.config.extraDisposableEmailDomains),
      });
    } catch (error) {
      if (error instanceof Error && error.message === "DISPOSABLE_EMAIL") {
        throw disposableEmail();
      }
      throw validationError(
        { field: "email" },
        "Enter a valid email address such as name@company.com.",
      );
    }
  }

  private async issueVerificationToken(
    userId: string,
    name: string | null,
    now: Date,
  ): Promise<{ devUrl?: string; emailDelivered: boolean }> {
    const token = createOpaqueToken(32);
    const expiresAt = addHours(now, this.config.verificationTokenTtlHours);

    this.db
      .prepare(
        "UPDATE email_verification_tokens SET consumed_at = ? WHERE user_id = ? AND consumed_at IS NULL",
      )
      .run(now.toISOString(), userId);

    this.db
      .prepare(
        `INSERT INTO email_verification_tokens (id, user_id, token_hash, expires_at, consumed_at, created_at)
         VALUES (?, ?, ?, ?, NULL, ?)`,
      )
      .run(createId(), userId, hashToken(token), expiresAt.toISOString(), now.toISOString());

    const verificationUrl = `${this.config.appOrigin}/verify?token=${encodeURIComponent(token)}`;

    let emailDelivered = false;
    try {
      await this.emailService.sendVerificationEmail({
        to: this.findUserById(userId)?.email ?? "",
        name,
        verificationUrl,
        expiresAt,
      });
      // Only SMTP mode actually delivers; log mode just writes to stdout.
      emailDelivered = this.config.emailDeliveryMode === "smtp";
    } catch (error) {
      this.logger.error(
        {
          err: error,
          userId,
          emailMode: this.config.emailDeliveryMode,
          smtpHost: this.config.smtpHost ?? null,
        },
        "Verification email was not delivered. The account stays unverified until a resend succeeds.",
      );
    }

    if (!this.config.isProduction && this.config.emailDeliveryMode === "log") {
      return { devUrl: verificationUrl, emailDelivered };
    }
    return { emailDelivered };
  }

  private async notifySignup(user: UserRow, meta: SessionMeta): Promise<void> {
    if (!this.config.signupNotificationsEnabled) return;
    try {
      await this.emailService.sendSignupNotification({
        userId: user.id,
        email: user.email,
        name: user.name,
        verifiedAt: new Date(),
        requestIp: meta.ip ?? null,
      });
    } catch (error) {
      // A notification failure must never block account activation.
      this.logger.error(
        {
          err: error,
          userId: user.id,
          emailMode: this.config.emailDeliveryMode,
          smtpHost: this.config.smtpHost ?? null,
        },
        "Failed to send the signup notification to the site owner.",
      );
    }
  }

  private audit(
    type: string,
    userId: string | null,
    metadata: Record<string, unknown>,
    ip: string | null | undefined,
  ): void {
    this.db
      .prepare(
        "INSERT INTO audit_events (id, type, user_id, metadata, ip, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      )
      .run(createId(), type, userId, JSON.stringify(metadata), ip ?? null, new Date().toISOString());
  }
}
