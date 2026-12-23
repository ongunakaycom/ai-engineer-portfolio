import { Suspense } from "react";
import { AuthShell } from "@/components/auth-shell";
import { VerifyEmailClient } from "@/components/verify-email-client";

export const metadata = {
  robots: { index: false, follow: false },
  title: "Verify email",
  description: "Confirm your email address to activate your portfolio account.",
};

export default function VerifyPage() {
  return (
    <AuthShell
      eyebrow="Email verification"
      title="Confirm your email."
      lede="Verification links are single-use, stored as hashes, and expire after 24 hours."
      aside={
        <div>
          <p className="mono-label">Security notes</p>
          <ul className="mt-4 space-y-3 text-xs leading-relaxed text-[var(--muted)]">
            <li>• Links are bound to one account and invalidated after use.</li>
            <li>• Requesting a new link invalidates the previous one.</li>
            <li>• Verification creates the session; no password is re-sent.</li>
            <li>• The owner is notified at info@ongunakay.com after verification.</li>
          </ul>
          <div className="mt-6 rounded-lg border border-[var(--line)] bg-white/[0.02] p-3">
            <p className="font-mono text-[10px] leading-relaxed text-[var(--faint)]">
              If the link expired, sign in and choose “Resend verification email”.
            </p>
          </div>
        </div>
      }
    >
      <Suspense
        fallback={
          <div className="flex items-center gap-3 rounded-xl border border-[var(--line)] p-4">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--line-strong)] border-t-[var(--lime)]" />
            <p className="text-sm text-[var(--muted)]">Loading verification link…</p>
          </div>
        }
      >
        <VerifyEmailClient />
      </Suspense>
    </AuthShell>
  );
}
