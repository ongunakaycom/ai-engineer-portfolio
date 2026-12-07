import type { ApiErrorCode } from "@portfolio/shared";

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: ApiErrorCode;
  readonly details?: unknown;
  readonly expose: boolean;

  constructor(options: {
    statusCode: number;
    code: ApiErrorCode;
    message: string;
    details?: unknown;
    expose?: boolean;
  }) {
    super(options.message);
    this.name = "AppError";
    this.statusCode = options.statusCode;
    this.code = options.code;
    this.details = options.details;
    this.expose = options.expose ?? options.statusCode < 500;
  }
}

export const unauthenticated = (message = "Authentication is required.") =>
  new AppError({ statusCode: 401, code: "UNAUTHENTICATED", message });

export const emailNotVerified = (message = "Verify your email address to continue.") =>
  new AppError({ statusCode: 403, code: "EMAIL_NOT_VERIFIED", message });

export const forbiddenOrigin = () =>
  new AppError({
    statusCode: 403,
    code: "FORBIDDEN_ORIGIN",
    message: "The request origin is not allowed.",
  });

export const validationError = (details: unknown, message = "The request is invalid.") =>
  new AppError({ statusCode: 400, code: "VALIDATION_ERROR", message, details });

export const invalidCredentials = () =>
  new AppError({
    statusCode: 401,
    code: "INVALID_CREDENTIALS",
    message: "Email or password is incorrect.",
  });

export const disposableEmail = () =>
  new AppError({
    statusCode: 422,
    code: "DISPOSABLE_EMAIL_NOT_ALLOWED",
    message:
      "Disposable or temporary email domains are not accepted. Use a durable email address.",
  });

export const invalidVerificationToken = () =>
  new AppError({
    statusCode: 400,
    code: "INVALID_VERIFICATION_TOKEN",
    message: "This verification link is invalid or has expired.",
  });

export const invalidResetToken = () =>
  new AppError({
    statusCode: 400,
    code: "INVALID_RESET_TOKEN",
    message: "This password reset link is invalid or has expired.",
  });

export const notFound = (message = "The requested resource was not found.") =>
  new AppError({ statusCode: 404, code: "NOT_FOUND", message });

export const internalError = () =>
  new AppError({
    statusCode: 500,
    code: "INTERNAL_ERROR",
    message: "An unexpected error occurred.",
    expose: false,
  });
