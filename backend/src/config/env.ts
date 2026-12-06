import { z } from "zod";

const booleanFromEnv = (defaultValue: boolean) =>
  z.preprocess((value) => {
    if (value === undefined || value === null || value === "") return defaultValue;
    if (typeof value === "boolean") return value;
    const normalized = String(value).trim().toLowerCase();
    if (["true", "1", "yes", "on"].includes(normalized)) return true;
    if (["false", "0", "no", "off"].includes(normalized)) return false;
    return value;
  }, z.boolean());

const optionalString = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().trim().min(1).optional(),
);

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  HOST: z.string().default("0.0.0.0"),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),
  TRUST_PROXY: booleanFromEnv(false),

  DATABASE_PATH: z.string().default("./data/portfolio.db"),
  APP_ORIGIN: z.string().url().default("http://localhost:3000"),
  ADDITIONAL_ALLOWED_ORIGINS: z.string().default(""),

  SESSION_COOKIE_NAME: z.string().min(1).default("portfolio_session"),
  SESSION_TTL_DAYS: z.coerce.number().int().min(1).max(90).default(7),
  COOKIE_SECURE: optionalString,
  BCRYPT_ROUNDS: z.coerce.number().int().min(4).max(15).default(12),

  VERIFICATION_TOKEN_TTL_HOURS: z.coerce.number().int().min(1).max(168).default(24),

  DAILY_CV_QUESTION_LIMIT: z.coerce.number().int().min(1).max(100).default(3),

  AI_PROVIDER: z.enum(["gemini", "vertex"]).default("gemini"),
  GEMINI_API_KEY: optionalString,
  GEMINI_MODEL: z.string().default("gemini-2.5-flash"),
  GOOGLE_CLOUD_PROJECT: optionalString,
  GOOGLE_CLOUD_LOCATION: z.string().default("us-central1"),
  AI_TEMPERATURE: z.coerce.number().min(0).max(1).default(0.2),
  AI_MAX_OUTPUT_TOKENS: z.coerce.number().int().min(128).max(4096).default(900),

  EMAIL_DELIVERY_MODE: z.enum(["smtp", "log"]).optional(),
  EMAIL_FROM: z.string().default("Ongun Akay Portfolio <no-reply@ongunakay.com>"),
  SMTP_HOST: optionalString,
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
  SMTP_SECURE: booleanFromEnv(false),
  SMTP_USER: optionalString,
  SMTP_PASS: optionalString,
  SIGNUP_NOTIFICATION_EMAIL: z.string().email().default("info@ongunakay.com"),
  SIGNUP_NOTIFICATIONS_ENABLED: booleanFromEnv(true),
  DISPOSABLE_EMAIL_EXTRA_DOMAINS: z.string().default(""),

  RATE_LIMIT_MAX: z.coerce.number().int().min(10).max(10_000).default(120),
  AUTH_RATE_LIMIT_MAX: z.coerce.number().int().min(3).max(1_000).default(10),
  CHAT_RATE_LIMIT_MAX: z.coerce.number().int().min(3).max(1_000).default(10),
});

export interface AppConfig {
  nodeEnv: "development" | "test" | "production";
  isProduction: boolean;
  port: number;
  host: string;
  logLevel: string;
  trustProxy: boolean;

  databasePath: string;
  appOrigin: string;
  allowedOrigins: string[];

  sessionCookieName: string;
  sessionTtlDays: number;
  cookieSecure: boolean;
  bcryptRounds: number;

  verificationTokenTtlHours: number;
  dailyCvQuestionLimit: number;

  aiProvider: "gemini" | "vertex";
  geminiApiKey?: string;
  geminiModel: string;
  vertexProject?: string;
  vertexLocation: string;
  aiTemperature: number;
  aiMaxOutputTokens: number;

  emailDeliveryMode: "smtp" | "log";
  emailFrom: string;
  smtpHost?: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser?: string;
  smtpPass?: string;
  signupNotificationEmail: string;
  signupNotificationsEnabled: boolean;
  extraDisposableEmailDomains: string[];

  rateLimitMax: number;
  authRateLimitMax: number;
  chatRateLimitMax: number;
}

function splitOrigins(value: string): string[] {
  return value
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
    .map((origin) => {
      try {
        return new URL(origin).origin;
      } catch {
        return origin.replace(/\/$/, "");
      }
    });
}

/**
 * Parse and validate environment configuration. Fails fast with a readable
 * message rather than surfacing undefined values deep inside a request.
 */
export function loadConfig(env: Record<string, string | undefined> = process.env): AppConfig {
  const parsed = envSchema.safeParse(env);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  const value = parsed.data;
  const isProduction = value.NODE_ENV === "production";
  const appOrigin = new URL(value.APP_ORIGIN).origin;
  const allowedOrigins = Array.from(
    new Set([appOrigin, ...splitOrigins(value.ADDITIONAL_ALLOWED_ORIGINS)]),
  );
  const emailDeliveryMode =
    value.EMAIL_DELIVERY_MODE ?? (value.SMTP_HOST ? "smtp" : "log");

  return {
    nodeEnv: value.NODE_ENV,
    isProduction,
    port: value.PORT,
    host: value.HOST,
    logLevel: value.LOG_LEVEL,
    trustProxy: value.TRUST_PROXY,

    databasePath: value.DATABASE_PATH,
    appOrigin,
    allowedOrigins,

    sessionCookieName: value.SESSION_COOKIE_NAME,
    sessionTtlDays: value.SESSION_TTL_DAYS,
    cookieSecure: value.COOKIE_SECURE
      ? ["true", "1", "yes", "on"].includes(value.COOKIE_SECURE.toLowerCase())
      : isProduction,
    bcryptRounds: value.BCRYPT_ROUNDS,

    verificationTokenTtlHours: value.VERIFICATION_TOKEN_TTL_HOURS,
    dailyCvQuestionLimit: value.DAILY_CV_QUESTION_LIMIT,

    aiProvider: value.AI_PROVIDER,
    geminiApiKey: value.GEMINI_API_KEY,
    geminiModel: value.GEMINI_MODEL,
    vertexProject: value.GOOGLE_CLOUD_PROJECT,
    vertexLocation: value.GOOGLE_CLOUD_LOCATION,
    aiTemperature: value.AI_TEMPERATURE,
    aiMaxOutputTokens: value.AI_MAX_OUTPUT_TOKENS,

    emailDeliveryMode,
    emailFrom: value.EMAIL_FROM,
    smtpHost: value.SMTP_HOST,
    smtpPort: value.SMTP_PORT,
    smtpSecure: value.SMTP_SECURE,
    smtpUser: value.SMTP_USER,
    smtpPass: value.SMTP_PASS,
    signupNotificationEmail: value.SIGNUP_NOTIFICATION_EMAIL,
    signupNotificationsEnabled: value.SIGNUP_NOTIFICATIONS_ENABLED,
    extraDisposableEmailDomains: value.DISPOSABLE_EMAIL_EXTRA_DOMAINS.split(",")
      .map((domain) => domain.trim().toLowerCase())
      .filter(Boolean),

    rateLimitMax: value.RATE_LIMIT_MAX,
    authRateLimitMax: value.AUTH_RATE_LIMIT_MAX,
    chatRateLimitMax: value.CHAT_RATE_LIMIT_MAX,
  };
}
