"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { RegisterResponse } from "@portfolio/shared";
import { Icon } from "@/components/icons";
import { ApiError, api } from "@/lib/api";
import { validateRegistration } from "@/lib/validation";

export function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RegisterResponse | null>(null);
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const validation = validateRegistration({ name, email, password });
    if (password !== confirm) validation.confirm = "Passwords do not match.";
    setFieldErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setPending(true);
    setError(null);
    try {
      const response = await api.register({
        email: email.trim(),
        password,
        ...(name.trim() ? { name: name.trim() } : {}),
      });
      setResult(response);
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Unable to create the account right now. Please try again.",
      );
    } finally {
      setPending(false);
    }
  };

  if (result) {
    return (
      <div className="space-y-4">
        <div className="alert alert-success" role="status">
          <p className="font-medium">Account created.</p>
          <p className="mt-1">{result.message}</p>
        </div>
        {result.devVerificationUrl ? (
          <div className="alert alert-info">
            <p className="font-medium">Development email mode</p>
            <p className="mt-1">
              SMTP is not configured, so the verification link is shown here.
            </p>
            <a
              href={result.devVerificationUrl}
              className="link-underline mt-2 inline-block break-all text-xs"
            >
              Open verification link →
            </a>
          </div>
        ) : !result.emailDelivered ? (
          <div className="alert" role="alert">
            <p className="font-medium">The verification email could not be sent.</p>
            <p className="mt-1">
              Your account exists, but you cannot sign in until it is verified. Try
              requesting a new link from the sign-in page shortly; if it keeps failing,
              contact{" "}
              <a href="mailto:info@ongunakay.com" className="link-underline">
                info@ongunakay.com
              </a>
              .
            </p>
          </div>
        ) : (
          <p className="text-sm leading-relaxed text-[var(--muted)]">
            The verification link expires in 24 hours. If it does not arrive, check spam or
            request a new link from the sign-in page.
          </p>
        )}
        <Link href="/login" className="btn btn-secondary w-full">
          Go to sign in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="field">
        <label htmlFor="register-name">Name (optional)</label>
        <input
          id="register-name"
          type="text"
          className="input"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Your name"
        />
        {fieldErrors.name ? (
          <p className="text-xs text-[var(--danger)]">{fieldErrors.name}</p>
        ) : null}
      </div>

      <div className="field">
        <label htmlFor="register-email">Email</label>
        <input
          id="register-email"
          type="email"
          className="input"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={Boolean(fieldErrors.email)}
          placeholder="you@company.com"
          required
        />
        {fieldErrors.email ? (
          <p className="text-xs text-[var(--danger)]">{fieldErrors.email}</p>
        ) : null}
        <p className="text-[11px] text-[var(--faint)]">
          Disposable and temporary email domains are rejected.
        </p>
      </div>

      <div className="field">
        <label htmlFor="register-password">Password</label>
        <input
          id="register-password"
          type="password"
          className="input"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          aria-invalid={Boolean(fieldErrors.password)}
          placeholder="At least 10 characters"
          required
        />
        {fieldErrors.password ? (
          <p className="text-xs text-[var(--danger)]">{fieldErrors.password}</p>
        ) : null}
      </div>

      <div className="field">
        <label htmlFor="register-confirm">Confirm password</label>
        <input
          id="register-confirm"
          type="password"
          className="input"
          autoComplete="new-password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          aria-invalid={Boolean(fieldErrors.confirm)}
          required
        />
        {fieldErrors.confirm ? (
          <p className="text-xs text-[var(--danger)]">{fieldErrors.confirm}</p>
        ) : null}
      </div>

      {error ? (
        <div className="alert" role="alert">
          {error}
        </div>
      ) : null}

      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
        <Icon name="arrow-up-right" size={15} />
      </button>

      <p className="text-center text-xs text-[var(--muted)]">
        Already registered?{" "}
        <Link href="/login" className="link-underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
