import { afterEach, describe, expect, it } from "vitest";
import { createTestContext, registerAndVerify, type TestContext } from "./helpers";

describe("CV chat access control, quota, and RAG orchestration", () => {
  let ctx: TestContext | undefined;

  afterEach(async () => {
    await ctx?.app.close();
    ctx = undefined;
  });

  it("rejects unauthenticated chat and quota requests with 401", async () => {
    ctx = await createTestContext();

    const chat = await ctx.app.inject({
      method: "POST",
      url: "/api/chat",
      payload: { question: "What cloud platforms does Ongun work with?" },
    });
    expect(chat.statusCode).toBe(401);
    expect(chat.json()).toMatchObject({ error: { code: "UNAUTHENTICATED" } });

    const quota = await ctx.app.inject({ method: "GET", url: "/api/chat/quota" });
    expect(quota.statusCode).toBe(401);

    expect(ctx.ai.calls).toHaveLength(0);
  });

  it("allows exactly three questions per UTC day and then returns 429", async () => {
    ctx = await createTestContext();
    const { cookie } = await registerAndVerify(ctx);

    for (let index = 1; index <= 3; index += 1) {
      const response = await ctx.app.inject({
        method: "POST",
        url: "/api/chat",
        headers: { cookie },
        payload: { question: "What Kubernetes and Terraform experience does Ongun have?" },
      });
      expect(response.statusCode).toBe(200);
      const body = response.json() as {
        answer: string;
        model: string;
        citations: Array<{ title: string }>;
        quota: { used: number; remaining: number; limit: number };
      };
      expect(body.answer).toContain("cloud");
      expect(body.model).toBe("gemini-test-model");
      expect(body.citations.length).toBeGreaterThan(0);
      expect(body.quota).toMatchObject({ used: index, remaining: 3 - index, limit: 3 });
    }

    const fourth = await ctx.app.inject({
      method: "POST",
      url: "/api/chat",
      headers: { cookie },
      payload: { question: "Tell me about the zero-trust programme." },
    });
    expect(fourth.statusCode).toBe(429);
    expect(fourth.json()).toMatchObject({
      error: { code: "QUOTA_EXCEEDED", details: { quota: { used: 3, remaining: 0 } } },
    });
    expect(ctx.ai.calls).toHaveLength(3);

    const quota = await ctx.app.inject({
      method: "GET",
      url: "/api/chat/quota",
      headers: { cookie },
    });
    expect(quota.json()).toMatchObject({
      limit: 3,
      used: 3,
      remaining: 0,
    });
    expect(typeof (quota.json() as { resetAt: string }).resetAt).toBe("string");
  });

  it("refunds the quota when the AI provider fails", async () => {
    ctx = await createTestContext();
    const { cookie } = await registerAndVerify(ctx);

    ctx.ai.failNext = true;
    const failed = await ctx.app.inject({
      method: "POST",
      url: "/api/chat",
      headers: { cookie },
      payload: { question: "Summarise the AI systems experience." },
    });
    expect(failed.statusCode).toBe(502);

    const quotaAfterFailure = await ctx.app.inject({
      method: "GET",
      url: "/api/chat/quota",
      headers: { cookie },
    });
    expect(quotaAfterFailure.json()).toMatchObject({ used: 0, remaining: 3 });

    const retry = await ctx.app.inject({
      method: "POST",
      url: "/api/chat",
      headers: { cookie },
      payload: { question: "Summarise the AI systems experience." },
    });
    expect(retry.statusCode).toBe(200);
    expect(ctx.ai.calls).toHaveLength(1);
  });

  it("returns a clean 503 when Gemini credentials are absent", async () => {
    ctx = await createTestContext({ aiClient: null });
    const { cookie } = await registerAndVerify(ctx);

    const response = await ctx.app.inject({
      method: "POST",
      url: "/api/chat",
      headers: { cookie },
      payload: { question: "What is the security experience?" },
    });
    expect(response.statusCode).toBe(503);
    expect(response.json()).toMatchObject({ error: { code: "AI_NOT_CONFIGURED" } });

    const quota = await ctx.app.inject({
      method: "GET",
      url: "/api/chat/quota",
      headers: { cookie },
    });
    expect(quota.json()).toMatchObject({ used: 0, remaining: 3 });
  });

  it("validates question length", async () => {
    ctx = await createTestContext();
    const { cookie } = await registerAndVerify(ctx);

    const tooShort = await ctx.app.inject({
      method: "POST",
      url: "/api/chat",
      headers: { cookie },
      payload: { question: "hi" },
    });
    expect(tooShort.statusCode).toBe(400);
    expect(tooShort.json()).toMatchObject({ error: { code: "VALIDATION_ERROR" } });

    const tooLong = await ctx.app.inject({
      method: "POST",
      url: "/api/chat",
      headers: { cookie },
      payload: { question: "a".repeat(501) },
    });
    expect(tooLong.statusCode).toBe(400);
    expect(ctx.ai.calls).toHaveLength(0);
  });

  it("isolates quotas per authenticated user", async () => {
    ctx = await createTestContext();
    const first = await registerAndVerify(ctx, "first@example.com");
    const second = await registerAndVerify(ctx, "second@example.com");

    const firstAsk = await ctx.app.inject({
      method: "POST",
      url: "/api/chat",
      headers: { cookie: first.cookie },
      payload: { question: "What is the cloud architecture experience?" },
    });
    expect(firstAsk.statusCode).toBe(200);

    const secondQuota = await ctx.app.inject({
      method: "GET",
      url: "/api/chat/quota",
      headers: { cookie: second.cookie },
    });
    expect(secondQuota.json()).toMatchObject({ used: 0, remaining: 3 });
  });
});
