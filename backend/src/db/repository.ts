import type {
  AuditEventDoc,
  SessionDoc,
  SessionWithUser,
  TokenDoc,
  UsageDoc,
  UserDoc,
} from "./types";

/**
 * Raised when a user insert collides with an existing email. Implementations
 * translate driver-specific errors into this domain error so services stay
 * storage-agnostic.
 */
export class DuplicateEmailError extends Error {
  constructor() {
    super("A user with this email already exists.");
    this.name = "DuplicateEmailError";
  }
}

export interface UserRepository {
  findByEmail(email: string): Promise<UserDoc | null>;
  findById(id: string): Promise<UserDoc | null>;
  create(user: UserDoc): Promise<void>;
  /** Marks an unverified account as verified. Returns false if another request won. */
  markVerified(userId: string, at: Date): Promise<boolean>;
  updatePassword(userId: string, passwordHash: string, at: Date): Promise<void>;
}

export interface SessionRepository {
  create(session: SessionDoc): Promise<void>;
  /** Resolves a non-expired session and its user in one call. */
  findValid(tokenHash: string, now: Date): Promise<SessionWithUser | null>;
  touch(tokenHash: string, at: Date): Promise<void>;
  deleteByTokenHash(tokenHash: string): Promise<void>;
  deleteByUserId(userId: string): Promise<void>;
  deleteExpired(now: Date): Promise<void>;
}

export interface TokenRepository {
  create(token: TokenDoc): Promise<void>;
  findActive(tokenHash: string, now: Date): Promise<TokenDoc | null>;
  /** Invalidates every outstanding token for a user. */
  consumeForUser(userId: string, at: Date): Promise<void>;
  deleteExpired(now: Date): Promise<void>;
}

export interface UsageRepository {
  getCount(userId: string, usageDate: string): Promise<number>;
  /**
   * Atomically reserves one question when the counter is below the limit.
   * Returns false when the limit has been reached.
   */
  tryIncrement(userId: string, usageDate: string, limit: number, now: Date): Promise<boolean>;
  decrement(userId: string, usageDate: string): Promise<void>;
}

export interface AuditRepository {
  record(event: AuditEventDoc): Promise<void>;
}

export interface Repositories {
  users: UserRepository;
  sessions: SessionRepository;
  verificationTokens: TokenRepository;
  passwordResetTokens: TokenRepository;
  usage: UsageRepository;
  audit: AuditRepository;
  /** Fails when the database is unreachable. Used by the health check. */
  ping(): Promise<void>;
  close(): Promise<void>;
}

export type { UsageDoc };
