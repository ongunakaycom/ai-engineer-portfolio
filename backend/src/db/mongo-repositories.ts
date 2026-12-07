import { MongoClient, type Collection, type Db } from "mongodb";
import type { Logger } from "../lib/logger";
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

interface UserMongo extends Omit<UserDoc, "id"> {
  _id: string;
}

interface SessionMongo extends Omit<SessionDoc, "id"> {
  _id: string;
}

interface TokenMongo extends Omit<TokenDoc, "id"> {
  _id: string;
}

interface UsageMongo {
  _id: string;
  userId: string;
  usageDate: string;
  questionCount: number;
  createdAt: Date;
}

interface AuditMongo {
  _id: string;
  type: string;
  userId: string | null;
  metadata: Record<string, unknown>;
  ip: string | null;
  createdAt: Date;
}

function toUser(doc: UserMongo): UserDoc {
  const { _id, ...rest } = doc;
  return { id: _id, ...rest };
}

function isDuplicateKey(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  );
}

function usageId(userId: string, usageDate: string): string {
  return `${userId}:${usageDate}`;
}

class MongoUserRepository implements UserRepository {
  private readonly collection: Collection<UserMongo>;

  constructor(db: Db) {
    this.collection = db.collection<UserMongo>("users");
  }

  async findByEmail(email: string): Promise<UserDoc | null> {
    const doc = await this.collection.findOne({ email });
    return doc ? toUser(doc) : null;
  }

  async findById(id: string): Promise<UserDoc | null> {
    const doc = await this.collection.findOne({ _id: id });
    return doc ? toUser(doc) : null;
  }

  async create(user: UserDoc): Promise<void> {
    const { id, ...rest } = user;
    try {
      await this.collection.insertOne({ _id: id, ...rest });
    } catch (error) {
      if (isDuplicateKey(error)) throw new DuplicateEmailError();
      throw error;
    }
  }

  async markVerified(userId: string, at: Date): Promise<boolean> {
    const result = await this.collection.updateOne(
      { _id: userId, emailVerifiedAt: null },
      { $set: { emailVerifiedAt: at, updatedAt: at } },
    );
    return result.modifiedCount === 1;
  }

  async updatePassword(userId: string, passwordHash: string, at: Date): Promise<void> {
    await this.collection.updateOne(
      { _id: userId },
      { $set: { passwordHash, updatedAt: at } },
    );
  }
}

class MongoSessionRepository implements SessionRepository {
  private readonly collection: Collection<SessionMongo>;

  constructor(
    private readonly db: Db,
    private readonly users: MongoUserRepository,
  ) {
    this.collection = db.collection<SessionMongo>("sessions");
  }

  async create(session: SessionDoc): Promise<void> {
    const { id, ...rest } = session;
    await this.collection.insertOne({ _id: id, ...rest });
  }

  async findValid(tokenHash: string, now: Date): Promise<SessionWithUser | null> {
    const session = await this.collection.findOne({
      tokenHash,
      expiresAt: { $gt: now },
    });
    if (!session) return null;

    const user = await this.users.findById(session.userId);
    if (!user) return null;

    const { _id, ...rest } = session;
    return { session: { id: _id, ...rest }, user };
  }

  async touch(tokenHash: string, at: Date): Promise<void> {
    await this.collection.updateOne({ tokenHash }, { $set: { lastSeenAt: at } });
  }

  async deleteByTokenHash(tokenHash: string): Promise<void> {
    await this.collection.deleteOne({ tokenHash });
  }

  async deleteByUserId(userId: string): Promise<void> {
    await this.collection.deleteMany({ userId });
  }

  async deleteExpired(now: Date): Promise<void> {
    await this.collection.deleteMany({ expiresAt: { $lte: now } });
  }
}

class MongoTokenRepository implements TokenRepository {
  private readonly collection: Collection<TokenMongo>;

  constructor(db: Db, name: string) {
    this.collection = db.collection<TokenMongo>(name);
  }

  async create(token: TokenDoc): Promise<void> {
    const { id, ...rest } = token;
    await this.collection.insertOne({ _id: id, ...rest });
  }

  async findActive(tokenHash: string, now: Date): Promise<TokenDoc | null> {
    const token = await this.collection.findOne({
      tokenHash,
      consumedAt: null,
      expiresAt: { $gt: now },
    });
    if (!token) return null;
    const { _id, ...rest } = token;
    return { id: _id, ...rest };
  }

  async consumeForUser(userId: string, at: Date): Promise<void> {
    await this.collection.updateMany(
      { userId, consumedAt: null },
      { $set: { consumedAt: at } },
    );
  }

  async deleteExpired(now: Date): Promise<void> {
    await this.collection.deleteMany({ expiresAt: { $lte: now } });
  }
}

class MongoUsageRepository implements UsageRepository {
  private readonly collection: Collection<UsageMongo>;

  constructor(db: Db) {
    this.collection = db.collection<UsageMongo>("cv_usage");
  }

  async getCount(userId: string, usageDate: string): Promise<number> {
    const doc = await this.collection.findOne({ _id: usageId(userId, usageDate) });
    return doc?.questionCount ?? 0;
  }

  async tryIncrement(
    userId: string,
    usageDate: string,
    limit: number,
    now: Date,
  ): Promise<boolean> {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const result = await this.collection.updateOne(
          { _id: usageId(userId, usageDate), questionCount: { $lt: limit } },
          {
            $inc: { questionCount: 1 },
            $setOnInsert: { userId, usageDate, createdAt: now },
          },
          { upsert: true },
        );
        return result.upsertedCount === 1 || result.modifiedCount === 1;
      } catch (error) {
        if (!isDuplicateKey(error)) throw error;

        // Two concurrent requests can race to create the counter document.
        // Retry so the conditional update applies to the row the winner
        // inserted. A full counter no longer matches the filter, so stop.
        if ((await this.getCount(userId, usageDate)) >= limit) return false;
      }
    }

    return false;
  }

  async decrement(userId: string, usageDate: string): Promise<void> {
    await this.collection.updateOne(
      { _id: usageId(userId, usageDate), questionCount: { $gt: 0 } },
      { $inc: { questionCount: -1 } },
    );
  }
}

class MongoAuditRepository implements AuditRepository {
  private readonly collection: Collection<AuditMongo>;

  constructor(db: Db) {
    this.collection = db.collection<AuditMongo>("audit_events");
  }

  async record(event: AuditEventDoc): Promise<void> {
    await this.collection.insertOne({
      _id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      ...event,
    });
  }
}

async function ensureIndexes(db: Db): Promise<void> {
  await Promise.all([
    db.collection("users").createIndex({ email: 1 }, { unique: true }),
    db.collection("sessions").createIndex({ tokenHash: 1 }, { unique: true }),
    db.collection("sessions").createIndex({ userId: 1 }),
    db.collection("sessions").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection("email_verification_tokens").createIndex(
      { tokenHash: 1 },
      { unique: true },
    ),
    db.collection("email_verification_tokens").createIndex({ userId: 1 }),
    db.collection("email_verification_tokens").createIndex(
      { expiresAt: 1 },
      { expireAfterSeconds: 0 },
    ),
    db.collection("password_reset_tokens").createIndex({ tokenHash: 1 }, { unique: true }),
    db.collection("password_reset_tokens").createIndex({ userId: 1 }),
    db.collection("password_reset_tokens").createIndex(
      { expiresAt: 1 },
      { expireAfterSeconds: 0 },
    ),
    db.collection("cv_usage").createIndex({ userId: 1, usageDate: 1 }, { unique: true }),
    db.collection("audit_events").createIndex({ type: 1, createdAt: -1 }),
    db.collection("audit_events").createIndex({ createdAt: -1 }),
  ]);
}

/**
 * Connects to MongoDB, verifies the deployment is reachable, and prepares the
 * indexes the application depends on (uniqueness and TTL cleanup).
 */
export async function createMongoRepositories(
  uri: string,
  dbName: string,
  logger: Logger,
): Promise<Repositories> {
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 8_000,
    connectTimeoutMS: 8_000,
    maxPoolSize: 10,
  });

  try {
    await client.connect();
    const db = client.db(dbName);
    await db.command({ ping: 1 });
    await ensureIndexes(db);

    logger.info({ dbName }, "Connected to MongoDB and ensured indexes.");

    const users = new MongoUserRepository(db);
    return {
      users,
      sessions: new MongoSessionRepository(db, users),
      verificationTokens: new MongoTokenRepository(db, "email_verification_tokens"),
      passwordResetTokens: new MongoTokenRepository(db, "password_reset_tokens"),
      usage: new MongoUsageRepository(db),
      audit: new MongoAuditRepository(db),
      ping: async () => {
        await db.command({ ping: 1 });
      },
      close: async () => {
        await client.close();
      },
    };
  } catch (error) {
    await client.close().catch(() => undefined);
    throw error;
  }
}
