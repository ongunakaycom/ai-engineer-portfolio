import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MongoClient } from "mongodb";
import { buildApp } from "../src/app";
import { createMongoRepositories } from "../src/db/mongo-repositories";
import { DuplicateEmailError, type Repositories } from "../src/db/repository";
import type { UserDoc } from "../src/db/types";
import type { Logger } from "../src/lib/logger";
import {
  cookieFrom,
  FakeAiClient,
  MemoryEmailService,
  testConfig,
  tokenFromVerificationUrl,
} from "./helpers";

const uri = process.env.MONGODB_URI_TEST;
const dbName = `portfolio_it_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

const logger: Logger = {
  info: () => {},
  warn: () => {},
  error: () => {},
  debug: () => {},
};

const base = new Date("2026-12-07T10:00:00.000Z");

function user(overrides: Partial<UserDoc> & Pick<UserDoc, "id" | "email">): UserDoc {
  return {
    name: "Test Engineer",
    passwordHash: "hash",
    emailVerifiedAt: null,
    createdAt: base,
    updatedAt: base,
    ...overrides,
  };
}

/**
 * Integration coverage for the real MongoDB driver. These tests only run when
 * MONGODB_URI_TEST points at a disposable database server.
 */
describe.skipIf(!uri)("MongoDB repositories", () => {
  let repositories: Repositories;

  beforeAll(async () => {
    repositories = await createMongoRepositories(uri!, dbName, logger);
  }, 30_000);

  afterAll(async () => {
    await repositories?.close();
    if (!uri) return;
    const client = new MongoClient(uri);
    await client.connect();
    await client.db(dbName).dropDatabase();
    await client.close();
  });

  it("stores users and enforces a unique email", async () => {
    await repositories.users.create(user({ id: "user-1", email: "one@example.com" }));

    const stored = await repositories.users.findByEmail("one@example.com");
    expect(stored).toMatchObject({ id: "user-1", email: "one@example.com" });

    await expect(
      repositories.users.create(user({ id: "user-2", email: "one@example.com" })),
    ).rejects.toBeInstanceOf(DuplicateEmailError);
  });

  it("marks a user verified exactly once", async () => {
    await repositories.users.create(user({ id: "verify-me", email: "verify@example.com" }));

    await expect(repositories.users.markVerified("verify-me", base)).resolves.toBe(true);
    await expect(repositories.users.markVerified("verify-me", base)).resolves.toBe(false);

    const stored = await repositories.users.findById("verify-me");
    expect(stored?.emailVerifiedAt?.toISOString()).toBe(base.toISOString());
  });

  it("consumes single-use tokens", async () => {
    const token = {
      id: "token-1",
      userId: "verify-me",
      tokenHash: "hash-1",
      expiresAt: new Date(base.getTime() + 60_000),
      consumedAt: null,
      createdAt: base,
    };

    await repositories.verificationTokens.create(token);
    await expect(
      repositories.verificationTokens.findActive("hash-1", base),
    ).resolves.toMatchObject({ id: "token-1" });

    await repositories.verificationTokens.consumeForUser("verify-me", base);
    await expect(
      repositories.verificationTokens.findActive("hash-1", base),
    ).resolves.toBeNull();
  });

  it("resolves sessions and revokes them", async () => {
    await repositories.sessions.create({
      id: "session-1",
      userId: "verify-me",
      tokenHash: "session-hash",
      expiresAt: new Date(base.getTime() + 60_000),
      createdAt: base,
      lastSeenAt: base,
      ip: "127.0.0.1",
      userAgent: "vitest",
    });

    const resolved = await repositories.sessions.findValid("session-hash", base);
    expect(resolved?.user.id).toBe("verify-me");

    await repositories.sessions.deleteByTokenHash("session-hash");
    await expect(
      repositories.sessions.findValid("session-hash", base),
    ).resolves.toBeNull();
  });

  it("enforces the quota atomically and refunds", async () => {
    const date = "2026-12-07";

    for (let index = 0; index < 3; index += 1) {
      await expect(
        repositories.usage.tryIncrement("quota-user", date, 3, base),
      ).resolves.toBe(true);
    }
    await expect(
      repositories.usage.tryIncrement("quota-user", date, 3, base),
    ).resolves.toBe(false);
    await expect(repositories.usage.getCount("quota-user", date)).resolves.toBe(3);

    await repositories.usage.decrement("quota-user", date);
    await expect(repositories.usage.getCount("quota-user", date)).resolves.toBe(2);
    await expect(
      repositories.usage.tryIncrement("quota-user", date, 3, base),
    ).resolves.toBe(true);
  });

  it("enforces the quota under concurrent consumption", async () => {
    const date = "2026-12-08";
    const results = await Promise.all(
      Array.from({ length: 20 }, () =>
        repositories.usage.tryIncrement("race-user", date, 3, base),
      ),
    );

    expect(results.filter(Boolean)).toHaveLength(3);
    await expect(repositories.usage.getCount("race-user", date)).resolves.toBe(3);
  });

  it("answers the health ping", async () => {
    await expect(repositories.ping()).resolves.toBeUndefined();
  });

  it("runs the registration and session flow through the HTTP layer", async () => {
    const appRepositories = await createMongoRepositories(uri!, dbName, logger);
    const email = new MemoryEmailService();
    const app = await buildApp({
      config: testConfig(),
      repositories: appRepositories,
      emailService: email,
      aiClient: new FakeAiClient(),
      logger: false,
    });

    try {
      const register = await app.inject({
        method: "POST",
        url: "/api/auth/register",
        payload: { email: "http-flow@example.com", password: "correct-horse-battery" },
      });
      expect(register.statusCode).toBe(201);
      expect(email.verificationEmails).toHaveLength(1);

      const verify = await app.inject({
        method: "POST",
        url: "/api/auth/verify-email",
        payload: {
          token: tokenFromVerificationUrl(email.verificationEmails[0]!.verificationUrl),
        },
      });
      expect(verify.statusCode).toBe(200);

      const cookie = cookieFrom(verify);
      const session = await app.inject({
        method: "GET",
        url: "/api/auth/session",
        headers: { cookie },
      });
      expect(session.json()).toMatchObject({
        user: { email: "http-flow@example.com", emailVerified: true },
      });

      const quota = await app.inject({
        method: "GET",
        url: "/api/chat/quota",
        headers: { cookie },
      });
      expect(quota.json()).toMatchObject({ limit: 3, used: 0, remaining: 3 });
    } finally {
      await app.close();
    }
  });
});
