/**
 * Persistence documents shared by every repository implementation.
 *
 * Mongo stores `id` as `_id`; the repository layer maps it to `id` so services
 * never depend on a specific database driver.
 */

export interface UserDoc {
  id: string;
  email: string;
  name: string | null;
  passwordHash: string;
  emailVerifiedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SessionDoc {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  createdAt: Date;
  lastSeenAt: Date;
  ip: string | null;
  userAgent: string | null;
}

export interface TokenDoc {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  consumedAt: Date | null;
  createdAt: Date;
}

export interface UsageDoc {
  userId: string;
  usageDate: string;
  questionCount: number;
}

export interface AuditEventDoc {
  type: string;
  userId: string | null;
  metadata: Record<string, unknown>;
  ip: string | null;
  createdAt: Date;
}

export interface SessionWithUser {
  session: SessionDoc;
  user: UserDoc;
}
