import { describe, expect, it } from "vitest";
import { buildApp } from "../src/app";
import { testConfig, createTestContext, registerAndVerify } from "./helpers";
import { createMemoryRepositories } from "../src/db/memory-repositories";

describe("health endpoint", () => {
  it("reports ok with in-memory repositories", async () => {
    const app = await buildApp({
      config: testConfig(),
      repositories: createMemoryRepositories(),
      logger: false,
    });

    const response = await app.inject({ method: "GET", url: "/api/health" });
    expect(response.statusCode).toBe(200);
    const body = response.json() as {
      status: string;
      service: string;
      version: string;
      database: string;
      timestamp: string;
    };
    expect(body.status).toBe("ok");
    expect(body.service).toBe("portfolio-backend");
    expect(body.version).toBe("2.0.0");
    expect(body.database).toBe("ok");
    expect(typeof body.timestamp).toBe("string");

    await app.close();
  });

  it("returns 404 for unknown routes", async () => {
    const app = await buildApp({
      config: testConfig(),
      repositories: createMemoryRepositories(),
      logger: false,
    });

    const response = await app.inject({ method: "GET", url: "/api/no-such-endpoint" });
    expect(response.statusCode).toBe(404);
    expect(response.json()).toMatchObject({
      error: { code: "NOT_FOUND" },
    });

    await app.close();
  });
});

describe("input validation", () => {
  it("rejects a chat question below the minimum length", async () => {
    const ctx = await createTestContext();
    const { cookie } = await registerAndVerify(ctx);

    const response = await ctx.app.inject({
      method: "POST",
      url: "/api/chat",
      headers: { cookie },
      payload: { question: "no" },
    });
    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ error: { code: "VALIDATION_ERROR" } });

    await ctx.app.close();
  });

  it("rejects a chat question above the maximum length", async () => {
    const ctx = await createTestContext();
    const { cookie } = await registerAndVerify(ctx);

    const response = await ctx.app.inject({
      method: "POST",
      url: "/api/chat",
      headers: { cookie },
      payload: { question: "a".repeat(501) },
    });
    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ error: { code: "VALIDATION_ERROR" } });

    await ctx.app.close();
  });

  it("rejects registration with a short password", async () => {
    const app = await buildApp({
      config: testConfig(),
      repositories: createMemoryRepositories(),
      logger: false,
    });

    const response = await app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: { email: "engineer@example.com", password: "short" },
    });
    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ error: { code: "VALIDATION_ERROR" } });

    await app.close();
  });

  it("rejects registration with a malformed email", async () => {
    const app = await buildApp({
      config: testConfig(),
      repositories: createMemoryRepositories(),
      logger: false,
    });

    const response = await app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: { email: "not-an-email", password: "correct-horse-battery" },
    });
    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ error: { code: "VALIDATION_ERROR" } });

    await app.close();
  });
});
