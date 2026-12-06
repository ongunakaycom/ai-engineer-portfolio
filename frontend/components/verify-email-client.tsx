"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { Icon } from "@/components/icons";
import { ApiError, api } from "@/lib/api";

type Status = "idle" | "verifying" | "success" | "error";

export function VerifyEmailClient() {
  const params = useSearchParams();
  const router = useRouter();
  const { refresh } = useAuth();
  const token = params.get("token");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(
    token ? null : "This link is missing a verification token.",
  );
  const started = useRef(false);

  const verify = useCallback(async () => {
    if (!token) return;
    setStatus("verifying");
    setMessage(null);
    try {
      await api.verifyEmail(token);
      await refresh();
      setStatus("success");
      setMessage("Your email is verified and your session is active.");
      window.setTimeout(() => {
        router.push("/chat");
        router.refresh();
      }, 1600);
    } catch (caught) {
      setStatus("error");
      setMessage(
        caught instanceof ApiError
          ? caught.message
          : "The verification link could not be processed.",
      );
    }
  }, [token, refresh, router]);

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;
    void verify();
  }, [token, verify]);

  return (
    <div className="space-y-5">
      {status === "verifying" || status === "idle" ? (
        <div className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-white/[0.02] p-4">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--line-strong)] border-t-[var(--lime)]" />
          <p className="text-sm text-[var(--muted)]">Verifying your email address…</p>
        </div>
      ) : null}

      {status === "success" ? (
        <div className="alert alert-success" role="status">
          <p className="flex items-center gap-2 font-medium">
            <Icon name="check" size={15} /> Email verified
          </p>
          <p className="mt-1">{message} Redirecting to the chat…</p>
        </div>
      ) : null}

      {status === "error" ? (
        <div className="space-y-4">
          <div className="alert" role="alert">
            <p className="flex items-center gap-2 font-medium">
              <Icon name="alert" size={15} /> Verification failed
            </p>
            <p className="mt-1">{message}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/login" className="btn btn-secondary">
              Back to sign in
            </Link>
            <Link href="/register" className="btn btn-ghost">
              Create a new account
            </Link>
          </div>
        </div>
      ) : null}

      {status === "success" ? (
        <Link href="/chat" className="btn btn-primary w-full">
          Continue to Chat with My CV
        </Link>
      ) : null}
    </div>
  );
}
