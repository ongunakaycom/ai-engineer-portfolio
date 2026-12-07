"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icons";
import { ApiError, api } from "@/lib/api";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!EMAIL_PATTERN.test(trimmed)) {
      setFieldError("Enter a valid email address.");
      return;
    }
    setFieldError(null);
    setError(null);
    setMessage(null);
    setPending(true);
    try {
      const result = await api.forgotPassword(trimmed);
      setMessage(result.message);
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Could not send the reset email right now. Please try again.",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="field">
        <label htmlFor="forgot-email">Email</label>
        <input
          id="forgot-email"
          type="email"
          className="input"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={Boolean(fieldError)}
          aria-describedby={fieldError ? "forgot-email-error" : undefined}
          placeholder="you@company.com"
          required
        />
        {fieldError ? (
          <p id="forgot-email-error" className="text-xs text-[var(--danger)]">
            {fieldError}
          </p>
        ) : null}
      </div>

      {message ? (
        <div className="alert alert-success" role="status">
          <p className="flex items-center gap-2 font-medium">
            <Icon name="check" size={15} /> Check your inbox
          </p>
          <p className="mt-1">{message}</p>
        </div>
      ) : null}

      {error ? (
        <div className="alert" role="alert">
          {error}
        </div>
      ) : null}

      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? "Sending…" : "Send reset link"}
      </button>

      <p className="text-center text-xs text-[var(--muted)]">
        Remembered it?{" "}
        <Link href="/login" className="link-underline">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
