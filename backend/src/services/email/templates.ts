function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function safeName(name: string | null | undefined): string {
  const trimmed = name?.trim();
  return trimmed ? trimmed.slice(0, 80) : "there";
}

export function verificationEmail(input: {
  name?: string | null;
  verificationUrl: string;
  expiresAt: Date;
}): { subject: string; text: string; html: string } {
  const name = safeName(input.name);
  const url = escapeHtml(input.verificationUrl);
  const expires = input.expiresAt.toISOString();

  return {
    subject: "Verify your email for the Ongun Akay portfolio",
    text: [
      `Hello ${name},`,
      "",
      "Confirm your email address to activate your account and use Chat with My CV.",
      "",
      `Verification link: ${input.verificationUrl}`,
      "",
      `This link expires at ${expires} (UTC). If you did not create this account, you can ignore this email.`,
      "",
      "Ongun Akay — Cloud, DevSecOps & AI Systems",
    ].join("\n"),
    html: `
      <div style="font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,sans-serif;line-height:1.6;color:#111827;max-width:560px;margin:0 auto;padding:32px">
        <p style="font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#6b7280;margin:0 0 24px">Ongun Akay · Portfolio</p>
        <h1 style="font-size:24px;line-height:1.25;margin:0 0 16px">Verify your email address</h1>
        <p>Hello ${escapeHtml(name)},</p>
        <p>Confirm your email address to activate your account and use <strong>Chat with My CV</strong>.</p>
        <p style="margin:28px 0">
          <a href="${url}" style="display:inline-block;background:#111827;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600">Verify email</a>
        </p>
        <p style="font-size:13px;color:#6b7280">This link expires at ${escapeHtml(expires)} (UTC). If you did not create this account, you can ignore this email.</p>
        <p style="font-size:13px;color:#6b7280;word-break:break-all">If the button does not work, open: ${url}</p>
      </div>
    `,
  };
}

export function passwordResetEmail(input: {
  name?: string | null;
  resetUrl: string;
  expiresAt: Date;
}): { subject: string; text: string; html: string } {
  const name = safeName(input.name);
  const url = escapeHtml(input.resetUrl);
  const expires = input.expiresAt.toISOString();

  return {
    subject: "Reset your password for the Ongun Akay portfolio",
    text: [
      `Hello ${name},`,
      "",
      "Use the link below to choose a new password for your portfolio account.",
      "",
      `Password reset link: ${input.resetUrl}`,
      "",
      `This link expires at ${expires} (UTC) and can be used once. If you did not request a reset, you can ignore this email; your password will not change.`,
      "",
      "Ongun Akay — Cloud, DevSecOps & AI Systems",
    ].join("\n"),
    html: `
      <div style="font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,sans-serif;line-height:1.6;color:#111827;max-width:560px;margin:0 auto;padding:32px">
        <p style="font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#6b7280;margin:0 0 24px">Ongun Akay · Portfolio</p>
        <h1 style="font-size:24px;line-height:1.25;margin:0 0 16px">Reset your password</h1>
        <p>Hello ${escapeHtml(name)},</p>
        <p>Use the button below to choose a new password for your portfolio account.</p>
        <p style="margin:28px 0">
          <a href="${url}" style="display:inline-block;background:#111827;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600">Choose a new password</a>
        </p>
        <p style="font-size:13px;color:#6b7280">This link expires at ${escapeHtml(expires)} (UTC) and can be used once. If you did not request a reset, you can ignore this email; your password will not change.</p>
        <p style="font-size:13px;color:#6b7280;word-break:break-all">If the button does not work, open: ${url}</p>
      </div>
    `,
  };
}

export function signupNotificationEmail(input: {
  userId: string;
  email: string;
  name?: string | null;
  verifiedAt: Date;
  requestIp?: string | null;
}): { subject: string; text: string; html: string } {
  const name = input.name?.trim() || "Not provided";
  const ip = input.requestIp || "Unknown";
  const verifiedAt = input.verifiedAt.toISOString();

  return {
    subject: `New verified signup: ${input.email}`,
    text: [
      "A new user has verified their email address.",
      "",
      `User ID: ${input.userId}`,
      `Email: ${input.email}`,
      `Name: ${name}`,
      `Verified at: ${verifiedAt} (UTC)`,
      `Request IP: ${ip}`,
    ].join("\n"),
    html: `
      <div style="font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,sans-serif;line-height:1.6;color:#111827;max-width:560px;margin:0 auto;padding:32px">
        <p style="font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#6b7280;margin:0 0 16px">Ongun Akay · Portfolio</p>
        <h1 style="font-size:22px;margin:0 0 16px">New verified signup</h1>
        <table style="width:100%;border-collapse:collapse;font-size:14px">
          <tr><td style="padding:8px 0;color:#6b7280">User ID</td><td style="padding:8px 0">${escapeHtml(input.userId)}</td></tr>
          <tr><td style="padding:8px 0;color:#6b7280">Email</td><td style="padding:8px 0">${escapeHtml(input.email)}</td></tr>
          <tr><td style="padding:8px 0;color:#6b7280">Name</td><td style="padding:8px 0">${escapeHtml(name)}</td></tr>
          <tr><td style="padding:8px 0;color:#6b7280">Verified at</td><td style="padding:8px 0">${escapeHtml(verifiedAt)} (UTC)</td></tr>
          <tr><td style="padding:8px 0;color:#6b7280">Request IP</td><td style="padding:8px 0">${escapeHtml(ip)}</td></tr>
        </table>
      </div>
    `,
  };
}
