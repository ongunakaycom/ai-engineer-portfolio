import { afterEach, describe, expect, it } from "vitest";
import { createTestContext, registerAndVerify, type TestContext } from "./helpers";

describe("agent and crawler discovery headers", () => {
  let ctx: TestContext | undefined;

  afterEach(async () => {
    await ctx?.app.close();
    ctx = undefined;
  });

  it("serves the public CV with indexable cache headers", async () => {
    ctx = await createTestContext();

    const response = await ctx.app.inject({ method: "GET", url: "/api/cv" });
    expect(response.statusCode).toBe(200);
    expect(response.headers["x-robots-tag"]).toBe("index, follow");
    expect(response.headers["cache-control"]).toBe("public, max-age=300, s-maxage=3600");

    const body = response.json() as {
      profile: { name: string };
      sections: Array<{ id: string }>;
    };
    expect(body.profile.name).toBe("Ongun Akay");
    expect(body.sections.length).toBeGreaterThan(0);
  });

  it("marks auth endpoints noindex and no-store", async () => {
    ctx = await createTestContext();

    const session = await ctx.app.inject({ method: "GET", url: "/api/auth/session" });
    expect(session.statusCode).toBe(200);
    expect(session.headers["x-robots-tag"]).toBe("noindex, nofollow");
    expect(session.headers["cache-control"]).toBe("no-store");

    const login = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/login",
      payload: { email: "engineer@example.com", password: "correct-horse-battery" },
    });
    expect(login.headers["x-robots-tag"]).toBe("noindex, nofollow");
    expect(login.headers["cache-control"]).toBe("no-store");
  });

  it("marks chat endpoints noindex and no-store", async () => {
    ctx = await createTestContext();
    const { cookie } = await registerAndVerify(ctx);

    const quota = await ctx.app.inject({
      method: "GET",
      url: "/api/chat/quota",
      headers: { cookie },
    });
    expect(quota.statusCode).toBe(200);
    expect(quota.headers["x-robots-tag"]).toBe("noindex, nofollow");
    expect(quota.headers["cache-control"]).toBe("no-store");

    const chat = await ctx.app.inject({
      method: "POST",
      url: "/api/chat",
      headers: { cookie },
      payload: { question: "What cloud platforms does Ongun work with?" },
    });
    expect(chat.statusCode).toBe(200);
    expect(chat.headers["x-robots-tag"]).toBe("noindex, nofollow");
    expect(chat.headers["cache-control"]).toBe("no-store");
  });
});
