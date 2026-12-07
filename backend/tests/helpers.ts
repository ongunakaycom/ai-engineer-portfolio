import type { FastifyInstance } from "fastify";
import { buildApp } from "../src/app";
import { loadConfig, type AppConfig } from "../src/config/env";
import { createMemoryRepositories } from "../src/db/memory-repositories";
import { AppError } from "../src/lib/errors";
import type { AiClient, AiGenerationInput } from "../src/modules/ai/types";
import type {
  EmailService,
  PasswordResetEmailInput,
  SignupNotificationInput,
  VerificationEmailInput,
} from "../src/services/email/types";

export class MemoryEmailService implements EmailService {
  readonly verificationEmails: VerificationEmailInput[] = [];
  readonly passwordResetEmails: PasswordResetEmailInput[] = [];
  readonly notifications: SignupNotificationInput[] = [];

  async sendVerificationEmail(input: VerificationEmailInput): Promise<void> {
    this.verificationEmails.push(input);
  }

  async sendPasswordResetEmail(input: PasswordResetEmailInput): Promise<void> {
    this.passwordResetEmails.push(input);
  }

  async sendSignupNotification(input: SignupNotificationInput): Promise<void> {
    this.notifications.push(input);
  }
}

export class FailingEmailService implements EmailService {
  readonly verificationAttempts: VerificationEmailInput[] = [];

  async sendVerificationEmail(input: VerificationEmailInput): Promise<void> {
    this.verificationAttempts.push(input);
    throw new Error("SMTP delivery failed: 554 Message rejected");
  }

  async sendPasswordResetEmail(): Promise<void> {}

  async sendSignupNotification(): Promise<void> {}
}

export class FakeAiClient implements AiClient {
  readonly model = "groq-test-model";
  readonly calls: AiGenerationInput[] = [];
  answer = "Ongun has over a decade of cloud and AI engineering experience.";
  failNext = false;

  async generate(input: AiGenerationInput): Promise<string> {
    if (this.failNext) {
      this.failNext = false;
      throw new AppError({
        statusCode: 502,
        code: "AI_PROVIDER_ERROR",
        message: "Simulated provider outage.",
      });
    }
    this.calls.push(input);
    return this.answer;
  }
}

export function testConfig(overrides: Record<string, string | undefined> = {}): AppConfig {
  return loadConfig({
    NODE_ENV: "test",
    BCRYPT_ROUNDS: "4",
    APP_ORIGIN: "http://localhost:3000",
    LOG_LEVEL: "silent",
    RATE_LIMIT_MAX: "1000",
    AUTH_RATE_LIMIT_MAX: "1000",
    CHAT_RATE_LIMIT_MAX: "1000",
    EMAIL_DELIVERY_MODE: "log",
    SIGNUP_NOTIFICATIONS_ENABLED: "true",
    ...overrides,
  });
}

export interface TestContext {
  app: FastifyInstance;
  email: MemoryEmailService;
  ai: FakeAiClient;
  config: AppConfig;
}

export async function createTestContext(
  options: {
    aiClient?: AiClient | null;
    emailService?: EmailService;
    configOverrides?: Record<string, string | undefined>;
  } = {},
): Promise<TestContext> {
  const config = testConfig(options.configOverrides);
  const email = options.emailService ?? new MemoryEmailService();
  const ai = new FakeAiClient();
  const app = await buildApp({
    config,
    repositories: createMemoryRepositories(),
    emailService: email,
    aiClient: options.aiClient === undefined ? ai : options.aiClient,
    logger: false,
  });
  // Callers that pass a custom service use their own reference; the shared
  // context keeps the memory-service type for the standard tests.
  return { app, email: email as MemoryEmailService, ai, config };
}

export function cookieFrom(response: { headers: Record<string, unknown> }): string {
  const raw = response.headers["set-cookie"];
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== "string") throw new Error("Expected a Set-Cookie header");
  return value.split(";")[0] ?? "";
}

export function tokenFromVerificationUrl(url: string): string {
  return tokenFromUrl(url, "Verification");
}

export function tokenFromResetUrl(url: string): string {
  return tokenFromUrl(url, "Password reset");
}

function tokenFromUrl(url: string, label: string): string {
  const token = new URL(url).searchParams.get("token");
  if (!token) throw new Error(`${label} URL does not contain a token`);
  return token;
}

export async function registerAndVerify(
  ctx: TestContext,
  emailAddress = "engineer@example.com",
  password = "correct-horse-battery",
): Promise<{ cookie: string; userId: string }> {
  const register = await ctx.app.inject({
    method: "POST",
    url: "/api/auth/register",
    payload: { email: emailAddress, password, name: "Test Engineer" },
  });
  if (register.statusCode !== 201) {
    throw new Error(`Registration failed: ${register.statusCode} ${register.body}`);
  }

  const verification = ctx.email.verificationEmails.at(-1);
  if (!verification) throw new Error("No verification email captured");

  const verify = await ctx.app.inject({
    method: "POST",
    url: "/api/auth/verify-email",
    payload: { token: tokenFromVerificationUrl(verification.verificationUrl) },
  });
  if (verify.statusCode !== 200) {
    throw new Error(`Verification failed: ${verify.statusCode} ${verify.body}`);
  }

  const body = verify.json() as { user: { id: string } };
  return { cookie: cookieFrom(verify), userId: body.user.id };
}
