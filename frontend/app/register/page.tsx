import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { Icon } from "@/components/icons";
import { RegisterForm } from "@/components/register-form";

export const metadata = {
  robots: { index: false, follow: false },
  title: "Create account",
  description:
    "Create a verified account to ask grounded questions about Ongun Akay's CV. Disposable email domains are blocked.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      eyebrow="Onboarding"
      title="Create an account."
      lede="One verified account gives you three grounded CV questions per day. No marketing email, no chat history stored."
      aside={
        <div>
          <p className="mono-label">What happens next</p>
          <ol className="mt-4 space-y-4">
            {[
              ["01", "Create credentials", "Use a durable email address and a password of at least 10 characters."],
              ["02", "Verify your email", "A signed, single-use link is sent and expires after 24 hours."],
              ["03", "Start asking", "Your session activates immediately after verification."],
              ["04", "Notify the owner", "A verified-signup notification is sent to info@ongunakay.com."],
            ].map(([step, title, body]) => (
              <li key={step} className="flex gap-3">
                <span className="font-mono text-[11px] text-[var(--lime)]">{step}</span>
                <div>
                  <p className="text-sm font-medium text-[var(--text)]">{title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">{body}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-6 rounded-lg border border-[rgba(200,241,105,0.2)] bg-[rgba(200,241,105,0.05)] p-3">
            <p className="flex items-center gap-2 text-xs font-medium text-[var(--lime)]">
              <Icon name="shield" size={14} /> Abuse controls
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--muted)]">
              Disposable domains are rejected, tokens are stored hashed, and registration is
              rate limited per IP.
            </p>
          </div>
          <div className="mt-5 border-t border-[var(--line)] pt-5">
            <Link href="/login" className="text-xs text-[var(--muted)] hover:text-[var(--text)]">
              Already have an account? Sign in →
            </Link>
          </div>
        </div>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}
