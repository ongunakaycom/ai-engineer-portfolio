import {
  CHAT_QUESTION_MAX_LENGTH,
  CHAT_QUESTION_MIN_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from "@portfolio/shared";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateQuestion(value: string): string | null {
  const question = value.trim();
  if (question.length < CHAT_QUESTION_MIN_LENGTH) {
    return `Ask at least ${CHAT_QUESTION_MIN_LENGTH} characters.`;
  }
  if (question.length > CHAT_QUESTION_MAX_LENGTH) {
    return `Keep the question under ${CHAT_QUESTION_MAX_LENGTH} characters.`;
  }
  return null;
}

export interface RegistrationInput {
  name?: string;
  email: string;
  password: string;
}

export function validateRegistration(input: RegistrationInput): Record<string, string> {
  const errors: Record<string, string> = {};
  const email = input.email.trim();

  if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address.";
  }
  if (input.password.length < PASSWORD_MIN_LENGTH) {
    errors.password = `Use at least ${PASSWORD_MIN_LENGTH} characters.`;
  }
  if (input.password.length > PASSWORD_MAX_LENGTH) {
    errors.password = `Use at most ${PASSWORD_MAX_LENGTH} characters.`;
  }
  if ((input.name ?? "").trim().length > 80) {
    errors.name = "Keep your name under 80 characters.";
  }

  return errors;
}

export function validateLogin(input: { email: string; password: string }): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!EMAIL_PATTERN.test(input.email.trim())) errors.email = "Enter a valid email address.";
  if (!input.password) errors.password = "Enter your password.";
  return errors;
}
