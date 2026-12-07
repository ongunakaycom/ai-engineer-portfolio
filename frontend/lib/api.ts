import type {
  ChatResponse,
  CvResponse,
  ForgotPasswordResponse,
  HealthResponse,
  LoginResponse,
  QuotaSnapshot,
  RegisterResponse,
  ResetPasswordResponse,
  SessionResponse,
  VerifyEmailResponse,
} from "@portfolio/shared";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type RequestOptions = Omit<RequestInit, "body"> & { body?: unknown };

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, headers, ...rest } = options;

  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      ...rest,
      credentials: "include",
      headers: {
        ...(body === undefined ? {} : { "content-type": "application/json" }),
        ...headers,
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch {
    throw new ApiError(
      0,
      "NETWORK_ERROR",
      "The server could not be reached. Check your connection and try again.",
    );
  }

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const error = (payload as { error?: { code?: string; message?: string; details?: unknown } })
      ?.error;
    throw new ApiError(
      response.status,
      error?.code ?? "INTERNAL_ERROR",
      error?.message ?? "The request failed. Please try again.",
      error?.details,
    );
  }

  return payload as T;
}

export const api = {
  session: () => request<SessionResponse>("/auth/session", { cache: "no-store" }),

  register: (input: { email: string; password: string; name?: string }) =>
    request<RegisterResponse>("/auth/register", { method: "POST", body: input }),

  verifyEmail: (token: string) =>
    request<VerifyEmailResponse>("/auth/verify-email", { method: "POST", body: { token } }),

  resendVerification: (email: string) =>
    request<{ message: string }>("/auth/resend-verification", {
      method: "POST",
      body: { email },
    }),

  forgotPassword: (email: string) =>
    request<ForgotPasswordResponse>("/auth/forgot-password", {
      method: "POST",
      body: { email },
    }),

  resetPassword: (token: string, password: string) =>
    request<ResetPasswordResponse>("/auth/reset-password", {
      method: "POST",
      body: { token, password },
    }),

  login: (email: string, password: string) =>
    request<LoginResponse>("/auth/login", { method: "POST", body: { email, password } }),

  logout: () => request<{ message: string }>("/auth/logout", { method: "POST" }),

  quota: () => request<QuotaSnapshot>("/chat/quota", { cache: "no-store" }),

  chat: (question: string) =>
    request<ChatResponse>("/chat", { method: "POST", body: { question } }),

  health: () => request<HealthResponse>("/health", { cache: "no-store" }),

  cv: () => request<CvResponse>("/cv", { cache: "no-store" }),
};
