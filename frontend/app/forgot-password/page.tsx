import { AuthShell } from "@/components/auth-shell";
import { ForgotPasswordForm } from "@/components/forgot-password-form";

export const metadata = {
  robots: { index: false, follow: false },
  title: "Forgot password",
  description: "Request a single-use link to reset your portfolio account password.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      eyebrow="Password reset"
      title="Forgot your password?"
      lede="Enter your account email and we will send a single-use reset link if the account exists."
      aside={
        <div>
          <p className="mono-label">Security notes</p>
          <ul className="mt-4 space-y-3 text-xs leading-relaxed text-[var(--muted)]">
            <li>• The response is identical whether or not the account exists.</li>
            <li>• Reset links are hashed in the database and expire after one hour.</li>
            <li>• Requesting a new link invalidates any previous one.</li>
            <li>• A successful reset signs out every existing session.</li>
          </ul>
        </div>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
