import type { AuthUser, RegisterRequest } from "@portfolio/shared";
import bcrypt from "bcryptjs";
import type { AppConfig } from "../../config/env";
import { DuplicateEmailError, type Repositories } from "../../db/repository";
import type { UserDoc } from "../../db/types";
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
import { SessionService, toAuthUser } from "./session";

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

export class AuthService {
  private readonly dummyHash: string;

  constructor(
    private readonly repositories: Repositories,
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

    const existing = await this.findUserByEmail(email);
    if (existing) {
      throw new AppError({
        statusCode: 409,
        code: "EMAIL_ALREADY_REGISTERED",
        message: existing.emailVerifiedAt
          ? "An account with this email already exists. Sign in instead."
          : "An account with this email is pending verification. Resend the verification email to continue.",
      });
    }

    const now = new Date();
    const passwordHash = await hashPassword(input.password, this.config.bcryptRounds);
    const userId = createId();
    const name = input.name?.trim() ? input.name.trim().slice(0, 80) : null;

    const user: UserDoc = {
      id: userId,
      email,
      name,
      passwordHash,
      emailVerifiedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    try {
      await this.repositories.users.create(user);
    } catch (error) {
      if (error instanceof DuplicateEmailError) {
        // Another registration for the same address won the race.
        throw new AppError({
          statusCode: 409,
          code: "EMAIL_ALREADY_REGISTERED",
          message:
            "An account with this email already exists or is pending verification. Sign in or resend the verification email to continue.",
        });
      }
      throw error;
    }

    const verification = await this.issueVerificationToken(userId, email, name, now);
    await this.audit("user.registered", userId, { email }, meta.ip);

    return {
      user: toAuthUser(user),
      ...(verification.devUrl ? { devVerificationUrl: verification.devUrl } : {}),
      emailDelivered: verification.emailDelivered,
    };
  }

  async verifyEmail(token: string, meta: SessionMeta = {}): Promise<AuthResult> {
    const now = new Date();
    const tokenRecord = await this.repositories.verificationTokens.findActive(
      hashToken(token.trim()),
      now,
    );
    if (!tokenRecord) throw invalidVerificationToken();

    const user = await this.findUserById(tokenRecord.userId);
    if (!user) throw invalidVerificationToken();

    // Re-check the domain in case the blocklist policy changed after signup.
    this.assertEmailPolicy(user.email);

    const newlyVerified = await this.repositories.users.markVerified(user.id, now);
    await this.repositories.verificationTokens.consumeForUser(user.id, now);

    const refreshed = await this.findUserById(user.id);
    if (!refreshed) throw invalidVerificationToken();

    if (newlyVerified) {
      await this.audit("user.verified", user.id, { email: user.email }, meta.ip);
      await this.notifySignup(refreshed, meta);
    }

    const session = await this.sessions.create(user.id, meta);
    return { user: toAuthUser(refreshed), session };
  }

  async resendVerification(emailInput: string): Promise<void> {
    const email = normalizeEmail(emailInput);
    const user = await this.findUserByEmail(email);
    if (!user || user.emailVerifiedAt) return;

    await this.issueVerificationToken(user.id, user.email, user.name, new Date());
    await this.audit("user.verification_resent", user.id, { email }, null);
  }

  /**
   * Always resolves without revealing whether the address exists. A reset link
   * is only generated and emailed for a known account.
   */
  async requestPasswordReset(emailInput: string): Promise<void> {
    const email = normalizeEmail(emailInput);
    const user = await this.findUserByEmail(email);
    // Unverified accounts cannot sign in yet; they belong in the verification flow.
    if (!user || !user.emailVerifiedAt) return;

    const now = new Date();
    const token = createOpaqueToken(32);
    const expiresAt = addHours(now, this.config.passwordResetTokenTtlHours);

    await this.repositories.passwordResetTokens.consumeForUser(user.id, now);
    await this.repositories.passwordResetTokens.create({
      id: createId(),
      userId: user.id,
      tokenHash: hashToken(token),
      expiresAt,
      consumedAt: null,
      createdAt: now,
    });

    await this.audit("user.password_reset_requested", user.id, { email }, null);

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
    const now = new Date();
    const tokenRecord = await this.repositories.passwordResetTokens.findActive(
      hashToken(tokenInput.trim()),
      now,
    );
    if (!tokenRecord) throw invalidResetToken();

    const user = await this.findUserById(tokenRecord.userId);
    if (!user) throw invalidResetToken();

    const passwordHash = await hashPassword(password, this.config.bcryptRounds);
    await this.repositories.users.updatePassword(user.id, passwordHash, now);
    await this.repositories.passwordResetTokens.consumeForUser(user.id, now);

    // A password change invalidates every existing session for the account.
    await this.sessions.revokeAllForUser(user.id);
    await this.audit("user.password_reset", user.id, { email: user.email }, meta.ip);
  }

  async login(
    emailInput: string,
    password: string,
    meta: SessionMeta = {},
  ): Promise<AuthResult> {
    const email = normalizeEmail(emailInput);
    const user = await this.findUserByEmail(email);

    if (!user) {
      await verifyPassword(password, this.dummyHash);
      await this.audit("auth.login_failed", null, { reason: "unknown_email" }, meta.ip);
      throw invalidCredentials();
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      await this.audit("auth.login_failed", user.id, { reason: "bad_password" }, meta.ip);
      throw invalidCredentials();
    }

    if (!user.emailVerifiedAt) {
      throw emailNotVerified(
        "Verify your email address before signing in. You can request a new verification email.",
      );
    }

    await this.sessions.deleteExpired();
    const session = await this.sessions.create(user.id, meta);
    await this.audit("auth.login", user.id, {}, meta.ip);
    return { user: toAuthUser(user), session };
  }

  async logout(token: string, userId?: string | null): Promise<void> {
    await this.sessions.revoke(token);
    if (userId) await this.audit("auth.logout", userId, {}, null);
  }

  async resolveSession(token: string): Promise<AuthUser | null> {
    return this.sessions.resolve(token);
  }

  async findUserByEmail(email: string): Promise<UserDoc | null> {
    return this.repositories.users.findByEmail(normalizeEmail(email));
  }

  async findUserById(id: string): Promise<UserDoc | null> {
    return this.repositories.users.findById(id);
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
    email: string,
    name: string | null,
    now: Date,
  ): Promise<{ devUrl?: string; emailDelivered: boolean }> {
    const token = createOpaqueToken(32);
    const expiresAt = addHours(now, this.config.verificationTokenTtlHours);

    await this.repositories.verificationTokens.consumeForUser(userId, now);
    await this.repositories.verificationTokens.create({
      id: createId(),
      userId,
      tokenHash: hashToken(token),
      expiresAt,
      consumedAt: null,
      createdAt: now,
    });

    const verificationUrl = `${this.config.appOrigin}/verify?token=${encodeURIComponent(token)}`;

    let emailDelivered = false;
    try {
      await this.emailService.sendVerificationEmail({
        to: email,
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

  private async notifySignup(user: UserDoc, meta: SessionMeta): Promise<void> {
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

  private async audit(
    type: string,
    userId: string | null,
    metadata: Record<string, unknown>,
    ip: string | null | undefined,
  ): Promise<void> {
    await this.repositories.audit.record({
      type,
      userId,
      metadata,
      ip: ip ?? null,
      createdAt: new Date(),
    });
  }
}
