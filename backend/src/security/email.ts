import { emailDomain, isDisposableEmail } from "./disposable-domains";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export interface EmailPolicy {
  extraDisposableDomains?: ReadonlySet<string>;
}

/** Validates shape plus disposable-domain policy. */
export function assertAcceptableEmail(email: string, policy: EmailPolicy = {}): void {
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    throw new Error("INVALID_EMAIL");
  }
  const domain = emailDomain(email);
  if (!domain || isDisposableEmail(email, policy.extraDisposableDomains)) {
    throw new Error("DISPOSABLE_EMAIL");
  }
}

export { emailDomain, isDisposableEmail, normalizeEmail } from "./disposable-domains";
