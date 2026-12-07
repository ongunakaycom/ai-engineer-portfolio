import type { FastifyInstance } from "fastify";
import type { AppConfig } from "../../config/env";
import type { AuthService } from "../../modules/auth/service";
import {
  clearSessionCookie,
  requestMeta,
  sessionToken,
  setSessionCookie,
} from "../../http/session";
import {
  forgotPasswordSchema,
  loginSchema,
  parse,
  registerSchema,
  resendSchema,
  resetPasswordSchema,
  verifySchema,
} from "../../http/validation";

export function registerAuthRoutes(
  app: FastifyInstance,
  config: AppConfig,
  auth: AuthService,
): void {
  app.get("/api/auth/session", async (request, reply) => {
    const token = sessionToken(request, config);
    const user = token ? await auth.resolveSession(token) : null;
    return reply.send({ user });
  });

  app.post(
    "/api/auth/register",
    { config: { rateLimit: { max: config.authRateLimitMax, timeWindow: "1 minute" } } },
    async (request, reply) => {
      const body = parse(registerSchema, request.body);
      const result = await auth.register(body, requestMeta(request));
      return reply.code(201).send({
        message: "Account created. Check your inbox to verify your email address.",
        verificationRequired: true,
        emailDelivered: result.emailDelivered,
        ...(result.devVerificationUrl
          ? { devVerificationUrl: result.devVerificationUrl }
          : {}),
      });
    },
  );

  app.post(
    "/api/auth/verify-email",
    { config: { rateLimit: { max: config.authRateLimitMax, timeWindow: "1 minute" } } },
    async (request, reply) => {
      const body = parse(verifySchema, request.body);
      const result = await auth.verifyEmail(body.token, requestMeta(request));
      setSessionCookie(reply, config, result.session);
      return reply.send({ user: result.user });
    },
  );

  app.post(
    "/api/auth/resend-verification",
    { config: { rateLimit: { max: 5, timeWindow: "1 minute" } } },
    async (request, reply) => {
      const body = parse(resendSchema, request.body);
      await auth.resendVerification(body.email);
      return reply.code(202).send({
        message:
          "If an unverified account exists for that address, a new verification email has been sent.",
      });
    },
  );

  app.post(
    "/api/auth/forgot-password",
    { config: { rateLimit: { max: 5, timeWindow: "1 minute" } } },
    async (request, reply) => {
      const body = parse(forgotPasswordSchema, request.body);
      await auth.requestPasswordReset(body.email);
      return reply.code(202).send({
        message:
          "If an account exists for that address, a password reset email has been sent.",
      });
    },
  );

  app.post(
    "/api/auth/reset-password",
    { config: { rateLimit: { max: config.authRateLimitMax, timeWindow: "1 minute" } } },
    async (request, reply) => {
      const body = parse(resetPasswordSchema, request.body);
      await auth.resetPassword(body.token, body.password, requestMeta(request));
      return reply.send({ message: "Password updated. Sign in with your new password." });
    },
  );

  app.post(
    "/api/auth/login",
    { config: { rateLimit: { max: config.authRateLimitMax, timeWindow: "1 minute" } } },
    async (request, reply) => {
      const body = parse(loginSchema, request.body);
      const result = await auth.login(body.email, body.password, requestMeta(request));
      setSessionCookie(reply, config, result.session);
      return reply.send({ user: result.user });
    },
  );

  app.post("/api/auth/logout", async (request, reply) => {
    const token = sessionToken(request, config);
    const user = token ? await auth.resolveSession(token) : null;
    if (token) await auth.logout(token, user?.id);
    clearSessionCookie(reply, config);
    return reply.send({ message: "Signed out." });
  });
}
