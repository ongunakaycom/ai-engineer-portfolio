"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth-provider";
import { Icon } from "@/components/icons";
import { ApiError, api } from "@/lib/api";
import { validateLogin } from "@/lib/validation";

export function LoginForm() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [resendStatus, setResendStatus] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const validation = validateLogin({ email, password });
    setFieldErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setPending(true);
    setError(null);
    setNeedsVerification(false);
    setResendStatus(null);
    try {
      await api.login(email.trim(), password);
      await refresh();
      router.push("/chat");
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError) {
        if (caught.code === "EMAIL_NOT_VERIFIED") {
          setNeedsVerification(true);
        }
        setError(caught.message);
      } else {
        setError("Unable to sign in right now. Please try again.");
      }
    } finally {
      setPending(false);
    }
  };

  const resend = async () => {
    setResendStatus(null);
    try {
      const result = await api.resendVerification(email.trim());
      setResendStatus(result.message);
    } catch (caught) {
      setResendStatus(
        caught instanceof ApiError ? caught.message : "Could not resend the verification email.",
      );
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="field">
        <label htmlFor="login-email">Email</label>
        <input
          id="login-email"
          type="email"
          className="input"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
          placeholder="you@company.com"
          required
        />
        {fieldErrors.email ? (
          <p id="login-email-error" className="text-xs text-[var(--danger)]">
            {fieldErrors.email}
          </p>
        ) : null}
      </div>

      <div className="field">
        <label htmlFor="login-password">Password</label>
        <input
          id="login-password"
          type="password"
          className="input"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          aria-invalid={Boolean(fieldErrors.password)}
          aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
          placeholder="Your password"
          required
        />
        {fieldErrors.password ? (
          <p id="login-password-error" className="text-xs text-[var(--danger)]">
            {fieldErrors.password}
          </p>
        ) : null}
      </div>

      {error ? (
        <div className="alert" role="alert">
          {error}
          {needsVerification ? (
            <div className="mt-3">
              <button
                type="button"
                onClick={resend}
                className="btn btn-secondary !min-h-[34px] !px-3 !py-1.5 text-xs"
              >
                <Icon name="mail" size={13} /> Resend verification email
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {resendStatus ? (
        <div className="alert alert-info" role="status">
          {resendStatus}
        </div>
      ) : null}

      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>

      <p className="text-center text-xs text-[var(--muted)]">
        <Link href="/forgot-password" className="link-underline">
          Forgot your password?
        </Link>
      </p>

      <p className="text-center text-xs text-[var(--muted)]">
        No account yet?{" "}
        <Link href="/register" className="link-underline">
          Create one
        </Link>
      </p>
    </form>
  );
}
