import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { Icon, type IconName } from "@/components/icons";
import { LoginForm } from "@/components/login-form";

const accessItems: Array<{ icon: IconName; title: string; body: string }> = [
  {
    icon: "lock",
    title: "Authenticated by default",
    body: "No question can be asked without a valid server-side session.",
  },
  {
    icon: "clock",
    title: "Three questions per day",
    body: "A server-enforced counter resets at 00:00 UTC.",
  },
  {
    icon: "shield",
    title: "Verified, durable email",
    body: "Disposable and temporary domains are rejected at registration.",
  },
  {
    icon: "spark",
    title: "Grounded answers",
    body: "Answers are retrieved from the CV and returned with citations.",
  },
];

export const metadata = {
  robots: { index: false, follow: false },
  title: "Sign in",
  description: "Sign in to use the authenticated Chat with My CV assistant.",
};

export default function LoginPage() {
  return (
    <AuthShell
      eyebrow="Account"
      title="Sign in to the CV assistant."
      lede="Sessions are cookie-based, server-validated, and require a verified email address."
      aside={
        <div>
          <p className="mono-label">Access model</p>
          <ul className="mt-4 space-y-4">
            {accessItems.map((item) => (
              <li key={item.title} className="flex gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--line)] bg-white/[0.03] text-[var(--lime)]">
                  <Icon name={item.icon} size={15} />
                </span>
                <div>
                  <p className="text-sm font-medium text-[var(--text)]">{item.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">{item.body}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-6 border-t border-[var(--line)] pt-5">
            <Link href="/chat" className="text-xs text-[var(--muted)] hover:text-[var(--text)]">
              ← Back to Chat with My CV
            </Link>
          </div>
        </div>
      }
    >
      <LoginForm />
    </AuthShell>
  );
}
