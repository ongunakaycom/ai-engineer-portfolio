/**
 * API contracts shared by the Next.js frontend and the Fastify backend.
 *
 * Keep these types transport-focused: no server-only imports, no Node APIs.
 * They are consumed directly from TypeScript source via the workspace package.
 */

export const DAILY_CV_QUESTION_LIMIT = 3;
export const CHAT_QUESTION_MIN_LENGTH = 3;
export const CHAT_QUESTION_MAX_LENGTH = 500;
export const PASSWORD_MIN_LENGTH = 10;
// bcrypt only considers the first 72 bytes; cap the input to avoid ambiguity.
export const PASSWORD_MAX_LENGTH = 72;

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  emailVerified: boolean;
  createdAt: string;
}

export interface SessionResponse {
  user: AuthUser | null;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
}

export interface RegisterResponse {
  message: string;
  verificationRequired: true;
  /**
   * True only when the verification email was handed to an SMTP server. False
   * means delivery failed or mail runs in log mode; the account exists but the
   * user cannot complete verification until a resend succeeds.
   */
  emailDelivered: boolean;
  /**
   * Only returned outside production when SMTP is not configured, so local
   * development and end-to-end tests can complete the verification flow.
   */
  devVerificationUrl?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: AuthUser;
}

export interface VerifyEmailRequest {
  token: string;
}

export interface VerifyEmailResponse {
  user: AuthUser;
}

export interface ResendVerificationRequest {
  email: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
}

export interface ResetPasswordResponse {
  message: string;
}

export interface QuotaSnapshot {
  limit: number;
  used: number;
  remaining: number;
  /** ISO-8601 instant when the UTC daily counter resets. */
  resetAt: string;
}

export interface ChatRequest {
  question: string;
}

export interface ChatCitation {
  id: string;
  title: string;
}

export interface ChatResponse {
  answer: string;
  model: string;
  citations: ChatCitation[];
  quota: QuotaSnapshot;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface HealthResponse {
  status: "ok";
  service: string;
  version: string;
  database?: string;
  timestamp: string;
}

export interface CvResponse {
  profile: {
    name: string;
    title: string;
    summary: string;
  };
  sections: Array<{
    id: string;
    title: string;
    summary?: string;
    bullets: string[];
  }>;
}

export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHENTICATED"
  | "EMAIL_NOT_VERIFIED"
  | "FORBIDDEN_ORIGIN"
  | "INVALID_CREDENTIALS"
  | "EMAIL_ALREADY_REGISTERED"
  | "DISPOSABLE_EMAIL_NOT_ALLOWED"
  | "INVALID_VERIFICATION_TOKEN"
  | "INVALID_RESET_TOKEN"
  | "QUOTA_EXCEEDED"
  | "AI_NOT_CONFIGURED"
  | "AI_PROVIDER_ERROR"
  | "RATE_LIMITED"
  | "NOT_FOUND"
  | "INTERNAL_ERROR";
