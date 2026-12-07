import { afterEach, describe, expect, it } from "vitest";
import {
  cookieFrom,
  createTestContext,
  FailingEmailService,
  registerAndVerify,
  tokenFromResetUrl,
  tokenFromVerificationUrl,
  type TestContext,
} from "./helpers";

describe("authentication and onboarding", () => {
  let ctx: TestContext | undefined;

  afterEach(async () => {
    await ctx?.app.close();
    ctx = undefined;
  });

  it("rejects disposable email domains at registration", async () => {
    ctx = await createTestContext();
    const response = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: {
        email: "throwaway@mailinator.com",
        password: "correct-horse-battery",
      },
    });

    expect(response.statusCode).toBe(422);
    expect(response.json()).toMatchObject({
      error: { code: "DISPOSABLE_EMAIL_NOT_ALLOWED" },
    });
    expect(ctx.email.verificationEmails).toHaveLength(0);
  });

  it("reports successful SMTP delivery on the register response", async () => {
    ctx = await createTestContext({
      configOverrides: { EMAIL_DELIVERY_MODE: "smtp" },
    });
    const register = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: { email: "engineer@example.com", password: "correct-horse-battery" },
    });

    expect(register.statusCode).toBe(201);
    expect(register.json()).toMatchObject({
      verificationRequired: true,
      emailDelivered: true,
    });
    expect(register.json().devVerificationUrl).toBeUndefined();
  });

  it("surfaces email delivery failure without failing registration", async () => {
    const email = new FailingEmailService();
    ctx = await createTestContext({
      emailService: email,
      configOverrides: { EMAIL_DELIVERY_MODE: "smtp" },
    });
    const register = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: { email: "engineer@example.com", password: "correct-horse-battery" },
    });

    expect(register.statusCode).toBe(201);
    expect(register.json()).toMatchObject({
      verificationRequired: true,
      emailDelivered: false,
    });
    expect(email.verificationAttempts).toHaveLength(1);

    // The account persists, so a retry surfaces as a pending duplicate.
    const duplicate = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: { email: "engineer@example.com", password: "correct-horse-battery" },
    });
    expect(duplicate.statusCode).toBe(409);
  });

  it("requires verification before login and notifies the owner exactly once", async () => {
    ctx = await createTestContext();
    const register = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: {
        email: "engineer@example.com",
        password: "correct-horse-battery",
        name: "Test Engineer",
      },
    });

    expect(register.statusCode).toBe(201);
    expect(register.json()).toMatchObject({ verificationRequired: true });
    expect(ctx.email.verificationEmails).toHaveLength(1);

    const unverifiedLogin = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/login",
      payload: { email: "engineer@example.com", password: "correct-horse-battery" },
    });
    expect(unverifiedLogin.statusCode).toBe(403);
    expect(unverifiedLogin.json()).toMatchObject({ error: { code: "EMAIL_NOT_VERIFIED" } });

    const duplicate = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: {
        email: "engineer@example.com",
        password: "correct-horse-battery",
      },
    });
    expect(duplicate.statusCode).toBe(409);
    expect(duplicate.json()).toMatchObject({ error: { code: "EMAIL_ALREADY_REGISTERED" } });

    const token = tokenFromVerificationUrl(
      ctx.email.verificationEmails[0]!.verificationUrl,
    );
    const verify = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/verify-email",
      payload: { token },
    });

    expect(verify.statusCode).toBe(200);
    expect(verify.json()).toMatchObject({
      user: { email: "engineer@example.com", emailVerified: true },
    });
    expect(ctx.email.notifications).toHaveLength(1);
    expect(ctx.email.notifications[0]).toMatchObject({
      email: "engineer@example.com",
    });

    const cookie = cookieFrom(verify);
    const session = await ctx.app.inject({
      method: "GET",
      url: "/api/auth/session",
      headers: { cookie },
    });
    expect(session.statusCode).toBe(200);
    expect(session.json()).toMatchObject({
      user: { email: "engineer@example.com", emailVerified: true },
    });

    const replay = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/verify-email",
      payload: { token },
    });
    expect(replay.statusCode).toBe(400);
    expect(replay.json()).toMatchObject({ error: { code: "INVALID_VERIFICATION_TOKEN" } });
    expect(ctx.email.notifications).toHaveLength(1);
  });

  it("supports resend, login, logout, and generic credential errors", async () => {
    ctx = await createTestContext();
    const register = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: { email: "resend@example.com", password: "correct-horse-battery" },
    });
    expect(register.statusCode).toBe(201);

    const firstToken = tokenFromVerificationUrl(
      ctx.email.verificationEmails[0]!.verificationUrl,
    );

    const resend = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/resend-verification",
      payload: { email: "resend@example.com" },
    });
    expect(resend.statusCode).toBe(202);
    expect(ctx.email.verificationEmails).toHaveLength(2);

    const oldToken = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/verify-email",
      payload: { token: firstToken },
    });
    expect(oldToken.statusCode).toBe(400);

    const newToken = tokenFromVerificationUrl(
      ctx.email.verificationEmails[1]!.verificationUrl,
    );
    const verify = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/verify-email",
      payload: { token: newToken },
    });
    expect(verify.statusCode).toBe(200);

    const wrongPassword = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/login",
      payload: { email: "resend@example.com", password: "wrong-password" },
    });
    expect(wrongPassword.statusCode).toBe(401);
    expect(wrongPassword.json()).toMatchObject({ error: { code: "INVALID_CREDENTIALS" } });

    const unknownUser = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/login",
      payload: { email: "nobody@example.com", password: "correct-horse-battery" },
    });
    expect(unknownUser.statusCode).toBe(401);
    expect(unknownUser.json()).toMatchObject({ error: { code: "INVALID_CREDENTIALS" } });

    const login = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/login",
      payload: { email: "resend@example.com", password: "correct-horse-battery" },
    });
    expect(login.statusCode).toBe(200);
    const cookie = cookieFrom(login);

    const logout = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/logout",
      headers: { cookie },
    });
    expect(logout.statusCode).toBe(200);

    const session = await ctx.app.inject({
      method: "GET",
      url: "/api/auth/session",
      headers: { cookie },
    });
    expect(session.json()).toMatchObject({ user: null });
  });

  it("maps a concurrent duplicate registration to a conflict, not a server error", async () => {
    ctx = await createTestContext();

    const payload = {
      email: "race@example.com",
      password: "correct-horse-battery",
    };
    const responses = await Promise.all([
      ctx.app.inject({ method: "POST", url: "/api/auth/register", payload }),
      ctx.app.inject({ method: "POST", url: "/api/auth/register", payload }),
    ]);

    expect(responses.map((response) => response.statusCode).sort()).toEqual([201, 409]);
    const conflict = responses.find((response) => response.statusCode === 409);
    expect(conflict?.json()).toMatchObject({
      error: { code: "EMAIL_ALREADY_REGISTERED" },
    });
    expect(ctx.email.verificationEmails).toHaveLength(1);
  });

  it("validates password length and email format", async () => {
    ctx = await createTestContext();
    const shortPassword = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: { email: "valid@example.com", password: "short" },
    });
    expect(shortPassword.statusCode).toBe(400);
    expect(shortPassword.json()).toMatchObject({ error: { code: "VALIDATION_ERROR" } });

    const badEmail = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: { email: "not-an-email", password: "correct-horse-battery" },
    });
    expect(badEmail.statusCode).toBe(400);
  });

  it("rejects cross-origin mutating requests", async () => {
    ctx = await createTestContext();
    const response = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/login",
      headers: { origin: "https://evil.example" },
      payload: { email: "engineer@example.com", password: "correct-horse-battery" },
    });
    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({ error: { code: "FORBIDDEN_ORIGIN" } });
  });

  it("creates a session only after verification", async () => {
    ctx = await createTestContext();
    const { cookie } = await registerAndVerify(ctx);
    const response = await ctx.app.inject({
      method: "GET",
      url: "/api/auth/session",
      headers: { cookie },
    });
    expect(response.json()).toMatchObject({
      user: { email: "engineer@example.com", emailVerified: true },
    });
  });

  it("returns a generic reset response without revealing unknown accounts", async () => {
    ctx = await createTestContext();

    const response = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/forgot-password",
      payload: { email: "nobody@example.com" },
    });

    expect(response.statusCode).toBe(202);
    expect(response.json()).toMatchObject({ message: expect.stringContaining("If an account") });
    expect(ctx.email.passwordResetEmails).toHaveLength(0);
  });

  it("resets the password with a single-use link and revokes old sessions", async () => {
    ctx = await createTestContext();
    const { cookie: oldCookie } = await registerAndVerify(ctx);

    const request = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/forgot-password",
      payload: { email: "engineer@example.com" },
    });
    expect(request.statusCode).toBe(202);
    expect(ctx.email.passwordResetEmails).toHaveLength(1);

    const token = tokenFromResetUrl(ctx.email.passwordResetEmails[0]!.resetUrl);

    const reset = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/reset-password",
      payload: { token, password: "new-correct-horse" },
    });
    expect(reset.statusCode).toBe(200);

    const staleSession = await ctx.app.inject({
      method: "GET",
      url: "/api/auth/session",
      headers: { cookie: oldCookie },
    });
    expect(staleSession.json()).toMatchObject({ user: null });

    const oldPassword = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/login",
      payload: { email: "engineer@example.com", password: "correct-horse-battery" },
    });
    expect(oldPassword.statusCode).toBe(401);

    const newPassword = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/login",
      payload: { email: "engineer@example.com", password: "new-correct-horse" },
    });
    expect(newPassword.statusCode).toBe(200);

    const replay = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/reset-password",
      payload: { token, password: "another-password" },
    });
    expect(replay.statusCode).toBe(400);
    expect(replay.json()).toMatchObject({ error: { code: "INVALID_RESET_TOKEN" } });
  });

  it("invalidates the previous reset link when a new one is requested", async () => {
    ctx = await createTestContext();
    await registerAndVerify(ctx);

    await ctx.app.inject({
      method: "POST",
      url: "/api/auth/forgot-password",
      payload: { email: "engineer@example.com" },
    });
    await ctx.app.inject({
      method: "POST",
      url: "/api/auth/forgot-password",
      payload: { email: "engineer@example.com" },
    });
    expect(ctx.email.passwordResetEmails).toHaveLength(2);

    const first = tokenFromResetUrl(ctx.email.passwordResetEmails[0]!.resetUrl);
    const second = tokenFromResetUrl(ctx.email.passwordResetEmails[1]!.resetUrl);

    const oldToken = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/reset-password",
      payload: { token: first, password: "another-password" },
    });
    expect(oldToken.statusCode).toBe(400);
    expect(oldToken.json()).toMatchObject({ error: { code: "INVALID_RESET_TOKEN" } });

    const newToken = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/reset-password",
      payload: { token: second, password: "another-password" },
    });
    expect(newToken.statusCode).toBe(200);
  });

  it("rejects reset tokens that were never issued", async () => {
    ctx = await createTestContext();
    const response = await ctx.app.inject({
      method: "POST",
      url: "/api/auth/reset-password",
      payload: { token: "not-a-real-reset-token-value", password: "correct-horse-battery" },
    });
    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ error: { code: "INVALID_RESET_TOKEN" } });
  });
});
