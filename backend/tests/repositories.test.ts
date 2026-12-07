import { describe, expect, it } from "vitest";
import { createMemoryRepositories } from "../src/db/memory-repositories";
import {
  DuplicateEmailError,
  type TokenRepository,
} from "../src/db/repository";
import type { SessionDoc, TokenDoc, UserDoc } from "../src/db/types";

const base = new Date("2026-12-07T10:00:00.000Z");
const usageDate = "2026-12-07";

function user(id: string, email: string): UserDoc {
  return {
    id,
    email,
    name: "Test Engineer",
    passwordHash: "hash",
    emailVerifiedAt: null,
    createdAt: base,
    updatedAt: base,
  };
}

function token(id: string, userId: string, hash: string, expiresInMs: number): TokenDoc {
  return {
    id,
    userId,
    tokenHash: hash,
    expiresAt: new Date(base.getTime() + expiresInMs),
    consumedAt: null,
    createdAt: base,
  };
}

async function seedToken(repository: TokenRepository, doc: TokenDoc): Promise<void> {
  await repository.create(doc);
}

describe("in-memory user repository", () => {
  it("rejects a duplicate email with a domain error", async () => {
    const repositories = createMemoryRepositories();
    await repositories.users.create(user("user-1", "one@example.com"));

    await expect(
      repositories.users.create(user("user-2", "one@example.com")),
    ).rejects.toBeInstanceOf(DuplicateEmailError);
  });

  it("marks a user verified exactly once", async () => {
    const repositories = createMemoryRepositories();
    await repositories.users.create(user("user-1", "one@example.com"));

    await expect(repositories.users.markVerified("user-1", base)).resolves.toBe(true);
    await expect(repositories.users.markVerified("user-1", base)).resolves.toBe(false);
  });
});

describe("in-memory quota repository", () => {
  it("reserves exactly the limit under concurrent consumption", async () => {
    const repositories = createMemoryRepositories();

    const results = await Promise.all(
      Array.from({ length: 25 }, () =>
        repositories.usage.tryIncrement("user-1", usageDate, 3, base),
      ),
    );

    expect(results.filter(Boolean)).toHaveLength(3);
    await expect(repositories.usage.getCount("user-1", usageDate)).resolves.toBe(3);
  });

  it("never refunds below zero and allows a new question afterwards", async () => {
    const repositories = createMemoryRepositories();
    await repositories.usage.tryIncrement("user-1", usageDate, 3, base);

    await repositories.usage.decrement("user-1", usageDate);
    await repositories.usage.decrement("user-1", usageDate);
    await repositories.usage.decrement("user-1", usageDate);

    await expect(repositories.usage.getCount("user-1", usageDate)).resolves.toBe(0);
    await expect(
      repositories.usage.tryIncrement("user-1", usageDate, 3, base),
    ).resolves.toBe(true);
  });

  it("keeps counters isolated per user and per UTC day", async () => {
    const repositories = createMemoryRepositories();
    await repositories.usage.tryIncrement("user-1", usageDate, 3, base);
    await repositories.usage.tryIncrement("user-1", "2026-12-08", 3, base);
    await repositories.usage.tryIncrement("user-2", usageDate, 3, base);

    await expect(repositories.usage.getCount("user-1", usageDate)).resolves.toBe(1);
    await expect(repositories.usage.getCount("user-1", "2026-12-08")).resolves.toBe(1);
    await expect(repositories.usage.getCount("user-2", usageDate)).resolves.toBe(1);
  });
});

describe("in-memory token repository", () => {
  it("consumes every outstanding token for one user only", async () => {
    const repositories = createMemoryRepositories();
    await seedToken(
      repositories.passwordResetTokens,
      token("token-1", "user-1", "hash-1", 60_000),
    );
    await seedToken(
      repositories.passwordResetTokens,
      token("token-2", "user-1", "hash-2", 60_000),
    );
    await seedToken(
      repositories.passwordResetTokens,
      token("token-3", "user-2", "hash-3", 60_000),
    );

    await repositories.passwordResetTokens.consumeForUser("user-1", base);

    await expect(
      repositories.passwordResetTokens.findActive("hash-1", base),
    ).resolves.toBeNull();
    await expect(
      repositories.passwordResetTokens.findActive("hash-2", base),
    ).resolves.toBeNull();
    await expect(
      repositories.passwordResetTokens.findActive("hash-3", base),
    ).resolves.toMatchObject({ id: "token-3" });
  });

  it("expires tokens at their TTL and deletes them", async () => {
    const repositories = createMemoryRepositories();
    await seedToken(
      repositories.verificationTokens,
      token("token-1", "user-1", "hash-1", 1_000),
    );

    await expect(
      repositories.verificationTokens.findActive("hash-1", base),
    ).resolves.toMatchObject({ id: "token-1" });
    await expect(
      repositories.verificationTokens.findActive(
        "hash-1",
        new Date(base.getTime() + 1_000),
      ),
    ).resolves.toBeNull();

    await repositories.verificationTokens.deleteExpired(
      new Date(base.getTime() + 2_000),
    );
    await expect(
      repositories.verificationTokens.findActive("hash-1", base),
    ).resolves.toBeNull();
  });
});

describe("in-memory session repository", () => {
  function session(id: string, hash: string, expiresInMs: number): SessionDoc {
    return {
      id,
      userId: "user-1",
      tokenHash: hash,
      expiresAt: new Date(base.getTime() + expiresInMs),
      createdAt: base,
      lastSeenAt: base,
      ip: null,
      userAgent: null,
    };
  }

  it("resolves only unexpired sessions that belong to an existing user", async () => {
    const repositories = createMemoryRepositories();
    await repositories.users.create(user("user-1", "one@example.com"));
    await repositories.sessions.create(session("session-1", "hash-1", 1_000));

    await expect(
      repositories.sessions.findValid("hash-1", base),
    ).resolves.toMatchObject({ user: { id: "user-1" } });
    await expect(
      repositories.sessions.findValid("hash-1", new Date(base.getTime() + 2_000)),
    ).resolves.toBeNull();
  });

  it("revokes every session for a user", async () => {
    const repositories = createMemoryRepositories();
    await repositories.users.create(user("user-1", "one@example.com"));
    await repositories.sessions.create(session("session-1", "hash-1", 60_000));
    await repositories.sessions.create(session("session-2", "hash-2", 60_000));

    await repositories.sessions.deleteByUserId("user-1");

    await expect(
      repositories.sessions.findValid("hash-1", base),
    ).resolves.toBeNull();
    await expect(
      repositories.sessions.findValid("hash-2", base),
    ).resolves.toBeNull();
  });
});
