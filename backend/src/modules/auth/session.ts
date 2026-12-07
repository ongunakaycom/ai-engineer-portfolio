import type { AuthUser } from "@portfolio/shared";
import type { AppConfig } from "../../config/env";
import type { Repositories } from "../../db/repository";
import type { UserDoc } from "../../db/types";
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

export function toAuthUser(user: UserDoc): AuthUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    emailVerified: user.emailVerifiedAt !== null,
    createdAt: user.createdAt.toISOString(),
  };
}

export class SessionService {
  constructor(
    private readonly repositories: Repositories,
    private readonly config: AppConfig,
  ) {}

  async create(userId: string, meta: SessionMeta = {}): Promise<SessionRecord> {
    const token = createOpaqueToken(32);
    const now = new Date();
    const expiresAt = addDays(now, this.config.sessionTtlDays);

    await this.repositories.sessions.create({
      id: createId(),
      userId,
      tokenHash: hashToken(token),
      expiresAt,
      createdAt: now,
      lastSeenAt: now,
      ip: meta.ip ?? null,
      userAgent: meta.userAgent?.slice(0, 512) ?? null,
    });

    return { token, expiresAt };
  }

  async resolve(token: string): Promise<AuthUser | null> {
    if (!token || token.length > 512) return null;

    const tokenHash = hashToken(token);
    const now = new Date();
    const result = await this.repositories.sessions.findValid(tokenHash, now);
    if (!result || result.user.emailVerifiedAt === null) return null;

    await this.repositories.sessions.touch(tokenHash, now);
    return toAuthUser(result.user);
  }

  async revoke(token: string): Promise<void> {
    if (!token) return;
    await this.repositories.sessions.deleteByTokenHash(hashToken(token));
  }

  async revokeAllForUser(userId: string): Promise<void> {
    await this.repositories.sessions.deleteByUserId(userId);
  }

  async deleteExpired(now: Date = new Date()): Promise<void> {
    await this.repositories.sessions.deleteExpired(now);
  }
}
