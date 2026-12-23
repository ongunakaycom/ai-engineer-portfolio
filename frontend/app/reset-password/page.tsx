import { Suspense } from "react";
import { AuthShell } from "@/components/auth-shell";
import { ResetPasswordForm } from "@/components/reset-password-form";

export const metadata = {
  robots: { index: false, follow: false },
  title: "Reset password",
  description: "Choose a new password for your portfolio account.",
};

export default function ResetPasswordPage() {
  return (
    <AuthShell
      eyebrow="Password reset"
      title="Choose a new password."
      lede="Reset links are single-use, stored as hashes, and expire one hour after they are sent."
      aside={
        <div>
          <p className="mono-label">Security notes</p>
          <ul className="mt-4 space-y-3 text-xs leading-relaxed text-[var(--muted)]">
            <li>• The link is bound to one account and invalidated after use.</li>
            <li>• Changing the password revokes all active sessions.</li>
            <li>• If the link expired, request a new one from the sign-in page.</li>
          </ul>
        </div>
      }
    >
      <Suspense
        fallback={
          <div className="flex items-center gap-3 rounded-xl border border-[var(--line)] p-4">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--line-strong)] border-t-[var(--lime)]" />
            <p className="text-sm text-[var(--muted)]">Loading reset link…</p>
          </div>
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
