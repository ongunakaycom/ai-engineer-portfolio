"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icons";
import { ApiError, api } from "@/lib/api";
import { validateRegistration } from "@/lib/validation";

export function ResetPasswordForm() {
  const params = useSearchParams();
  const token = params.get("token");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!token) return;

    const validation = validateRegistration({ email: "reset@example.com", password });
    const errors: Record<string, string> = {};
    if (validation.password) errors.password = validation.password;
    if (password !== confirm) errors.confirm = "Passwords do not match.";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setError(null);
    setPending(true);
    try {
      await api.resetPassword(token, password);
      setDone(true);
      setPassword("");
      setConfirm("");
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Could not reset the password. Please request a new link.",
      );
    } finally {
      setPending(false);
    }
  };

  if (!token) {
    return (
      <div className="space-y-4">
        <div className="alert" role="alert">
          <p className="flex items-center gap-2 font-medium">
            <Icon name="alert" size={15} /> Missing reset token
          </p>
          <p className="mt-1">Open the link from your password reset email to continue.</p>
        </div>
        <Link href="/forgot-password" className="btn btn-primary w-full">
          Request a new link
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="space-y-4">
        <div className="alert alert-success" role="status">
          <p className="flex items-center gap-2 font-medium">
            <Icon name="check" size={15} /> Password updated
          </p>
          <p className="mt-1">
            Your password has been changed and existing sessions were signed out. Sign in with
            the new password.
          </p>
        </div>
        <Link href="/login" className="btn btn-primary w-full">
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="field">
        <label htmlFor="reset-password">New password</label>
        <input
          id="reset-password"
          type="password"
          className="input"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          aria-invalid={Boolean(fieldErrors.password)}
          aria-describedby={fieldErrors.password ? "reset-password-error" : undefined}
          placeholder="Choose a strong password"
          required
        />
        {fieldErrors.password ? (
          <p id="reset-password-error" className="text-xs text-[var(--danger)]">
            {fieldErrors.password}
          </p>
        ) : null}
      </div>

      <div className="field">
        <label htmlFor="reset-confirm">Confirm new password</label>
        <input
          id="reset-confirm"
          type="password"
          className="input"
          autoComplete="new-password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          aria-invalid={Boolean(fieldErrors.confirm)}
          aria-describedby={fieldErrors.confirm ? "reset-confirm-error" : undefined}
          placeholder="Repeat the new password"
          required
        />
        {fieldErrors.confirm ? (
          <p id="reset-confirm-error" className="text-xs text-[var(--danger)]">
            {fieldErrors.confirm}
          </p>
        ) : null}
      </div>

      {error ? (
        <div className="alert" role="alert">
          {error}
          <div className="mt-3">
            <Link href="/forgot-password" className="btn btn-secondary !min-h-[34px] !px-3 !py-1.5 text-xs">
              <Icon name="mail" size={13} /> Request a new link
            </Link>
          </div>
        </div>
      ) : null}

      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? "Updating…" : "Set new password"}
      </button>

      <p className="text-center text-xs text-[var(--muted)]">
        <Link href="/login" className="link-underline">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
