import type { AuthUser } from "@portfolio/shared";
import type { AppConfig } from "../../config/env";
import type { Db } from "../../db/database";
import { createId, createOpaqueToken, hashToken } from "../../lib/crypto";
import { addDays } from "../../lib/time";

export interface SessionMeta {
  ip?: string | null;
  userAgent?: string | null;
}

export interface SessionRecord {
  token: string;
  expiresAt: Date;
}

export interface UserRow {
  id: string;
  email: string;
  name: string | null;
  password_hash: string;
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
}

interface SessionUserRow extends UserRow {
  session_expires_at: string;
}

export function toAuthUser(row: UserRow): AuthUser {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    emailVerified: row.email_verified_at !== null,
    createdAt: row.created_at,
  };
}

export class SessionService {
  constructor(
    private readonly db: Db,
    private readonly config: AppConfig,
  ) {}

  create(userId: string, meta: SessionMeta = {}): SessionRecord {
    const token = createOpaqueToken(32);
    const now = new Date();
    const expiresAt = addDays(now, this.config.sessionTtlDays);

    this.db
      .prepare(
        `INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at, last_seen_at, ip, user_agent)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        createId(),
        userId,
        hashToken(token),
        expiresAt.toISOString(),
        now.toISOString(),
        now.toISOString(),
        meta.ip ?? null,
        meta.userAgent?.slice(0, 512) ?? null,
      );

    return { token, expiresAt };
  }

  resolve(token: string): AuthUser | null {
    if (!token || token.length > 512) return null;

    const now = new Date().toISOString();
    const row = this.db
      .prepare(
        `SELECT u.*, s.expires_at AS session_expires_at
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = ? AND s.expires_at > ?`,
      )
      .get(hashToken(token), now) as SessionUserRow | undefined;

    if (!row || row.email_verified_at === null) return null;

    this.db
      .prepare("UPDATE sessions SET last_seen_at = ? WHERE token_hash = ?")
      .run(now, hashToken(token));

    return toAuthUser(row);
  }

  revoke(token: string): void {
    if (!token) return;
    this.db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
  }

  revokeAllForUser(userId: string): void {
    this.db.prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);
  }

  deleteExpired(now: Date = new Date()): void {
    this.db.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(now.toISOString());
  }
}
