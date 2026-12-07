import {
  DuplicateEmailError,
  type AuditRepository,
  type Repositories,
  type SessionRepository,
  type TokenRepository,
  type UsageRepository,
  type UserRepository,
} from "./repository";
import type {
  AuditEventDoc,
  SessionDoc,
  SessionWithUser,
  TokenDoc,
  UserDoc,
} from "./types";

class MemoryUserRepository implements UserRepository {
  constructor(
    private readonly byId: Map<string, UserDoc>,
    private readonly byEmail: Map<string, string>,
  ) {}

  async findByEmail(email: string): Promise<UserDoc | null> {
    const id = this.byEmail.get(email);
    return id ? (this.byId.get(id) ?? null) : null;
  }

  async findById(id: string): Promise<UserDoc | null> {
    return this.byId.get(id) ?? null;
  }

  async create(user: UserDoc): Promise<void> {
    if (this.byEmail.has(user.email)) {
      throw new DuplicateEmailError();
    }
    this.byId.set(user.id, user);
    this.byEmail.set(user.email, user.id);
  }

  async markVerified(userId: string, at: Date): Promise<boolean> {
    const user = this.byId.get(userId);
    if (!user || user.emailVerifiedAt !== null) return false;
    user.emailVerifiedAt = at;
    user.updatedAt = at;
    return true;
  }

  async updatePassword(userId: string, passwordHash: string, at: Date): Promise<void> {
    const user = this.byId.get(userId);
    if (!user) return;
    user.passwordHash = passwordHash;
    user.updatedAt = at;
  }
}

class MemorySessionRepository implements SessionRepository {
  private readonly byTokenHash = new Map<string, SessionDoc>();

  async create(session: SessionDoc): Promise<void> {
    this.byTokenHash.set(session.tokenHash, session);
  }

  async findValid(tokenHash: string, now: Date): Promise<SessionWithUser | null> {
    const session = this.byTokenHash.get(tokenHash);
    if (!session || session.expiresAt.getTime() <= now.getTime()) return null;
    const user = this.users.get(session.userId);
    if (!user) return null;
    return { session, user };
  }

  async touch(tokenHash: string, at: Date): Promise<void> {
    const session = this.byTokenHash.get(tokenHash);
    if (session) session.lastSeenAt = at;
  }

  async deleteByTokenHash(tokenHash: string): Promise<void> {
    this.byTokenHash.delete(tokenHash);
  }

  async deleteByUserId(userId: string): Promise<void> {
    for (const [tokenHash, session] of this.byTokenHash) {
      if (session.userId === userId) this.byTokenHash.delete(tokenHash);
    }
  }

  async deleteExpired(now: Date): Promise<void> {
    for (const [tokenHash, session] of this.byTokenHash) {
      if (session.expiresAt.getTime() <= now.getTime()) this.byTokenHash.delete(tokenHash);
    }
  }

  constructor(private readonly users: Map<string, UserDoc>) {}
}

class MemoryTokenRepository implements TokenRepository {
  private readonly byTokenHash = new Map<string, TokenDoc>();

  async create(token: TokenDoc): Promise<void> {
    this.byTokenHash.set(token.tokenHash, token);
  }

  async findActive(tokenHash: string, now: Date): Promise<TokenDoc | null> {
    const token = this.byTokenHash.get(tokenHash);
    if (!token || token.consumedAt !== null) return null;
    if (token.expiresAt.getTime() <= now.getTime()) return null;
    return token;
  }

  async consumeForUser(userId: string, at: Date): Promise<void> {
    for (const token of this.byTokenHash.values()) {
      if (token.userId === userId && token.consumedAt === null) token.consumedAt = at;
    }
  }

  async deleteExpired(now: Date): Promise<void> {
    for (const [tokenHash, token] of this.byTokenHash) {
      if (token.expiresAt.getTime() <= now.getTime()) this.byTokenHash.delete(tokenHash);
    }
  }
}

class MemoryUsageRepository implements UsageRepository {
  private readonly counters = new Map<string, number>();

  async getCount(userId: string, usageDate: string): Promise<number> {
    return this.counters.get(`${userId}:${usageDate}`) ?? 0;
  }

  async tryIncrement(
    userId: string,
    usageDate: string,
    limit: number,
    _now: Date,
  ): Promise<boolean> {
    const key = `${userId}:${usageDate}`;
    const current = this.counters.get(key) ?? 0;
    if (current >= limit) return false;
    this.counters.set(key, current + 1);
    return true;
  }

  async decrement(userId: string, usageDate: string): Promise<void> {
    const key = `${userId}:${usageDate}`;
    const current = this.counters.get(key) ?? 0;
    if (current > 0) this.counters.set(key, current - 1);
  }
}

class MemoryAuditRepository implements AuditRepository {
  readonly events: AuditEventDoc[] = [];

  async record(event: AuditEventDoc): Promise<void> {
    this.events.push(event);
  }
}

export interface MemoryRepositories extends Repositories {
  audit: MemoryAuditRepository;
}

/** Deterministic in-memory implementation used by the test suite. */
export function createMemoryRepositories(): MemoryRepositories {
  const usersById = new Map<string, UserDoc>();
  const userIdsByEmail = new Map<string, string>();
  const users = new MemoryUserRepository(usersById, userIdsByEmail);
  const sessions = new MemorySessionRepository(usersById);

  return {
    users,
    sessions,
    verificationTokens: new MemoryTokenRepository(),
    passwordResetTokens: new MemoryTokenRepository(),
    usage: new MemoryUsageRepository(),
    audit: new MemoryAuditRepository(),
    ping: async () => {},
    close: async () => {},
  };
}
