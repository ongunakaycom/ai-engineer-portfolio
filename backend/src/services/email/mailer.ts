import nodemailer, { type Transporter } from "nodemailer";
import type { AppConfig } from "../../config/env";
import { passwordResetEmail, signupNotificationEmail, verificationEmail } from "./templates";
import type {
  EmailService,
  PasswordResetEmailInput,
  SignupNotificationInput,
  VerificationEmailInput,
} from "./types";

export interface EmailLogger {
  info: (payload: Record<string, unknown>, message?: string) => void;
  error: (payload: Record<string, unknown>, message?: string) => void;
}

class LogEmailService implements EmailService {
  constructor(
    private readonly config: AppConfig,
    private readonly logger: EmailLogger,
  ) {}

  async sendVerificationEmail(input: VerificationEmailInput): Promise<void> {
    const template = verificationEmail(input);
    this.logger.info(
      {
        emailMode: "log",
        to: input.to,
        subject: template.subject,
        verificationUrl: input.verificationUrl,
      },
      "Email delivery is in log mode. Verification link logged for local development.",
    );
  }

  async sendPasswordResetEmail(input: PasswordResetEmailInput): Promise<void> {
    const template = passwordResetEmail(input);
    this.logger.info(
      {
        emailMode: "log",
        to: input.to,
        subject: template.subject,
        resetUrl: input.resetUrl,
      },
      "Email delivery is in log mode. Password reset link logged for local development.",
    );
  }

  async sendSignupNotification(input: SignupNotificationInput): Promise<void> {
    if (!this.config.signupNotificationsEnabled) return;
    const template = signupNotificationEmail(input);
    this.logger.info(
      {
        emailMode: "log",
        to: this.config.signupNotificationEmail,
        subject: template.subject,
        userId: input.userId,
        userEmail: input.email,
      },
      "Signup notification logged. Configure SMTP to deliver it.",
    );
  }
}

/**
 * Nodemailer surfaces SMTP failures as errors carrying the server response.
 * Copy only those transport details so the log line stays readable and never
 * contains SMTP credentials.
 */
function smtpErrorDetails(error: unknown): Record<string, unknown> {
  if (!error || typeof error !== "object") return {};
  const candidate = error as Record<string, unknown>;
  const details: Record<string, unknown> = {};
  for (const key of ["code", "errno", "command", "responseCode", "response", "syscall"]) {
    const value = candidate[key];
    if (value !== undefined && value !== null) details[key] = value;
  }
  return details;
}

class SmtpEmailService implements EmailService {
  private readonly transporter: Transporter;

  constructor(
    private readonly config: AppConfig,
    private readonly logger: EmailLogger,
    transporter?: Transporter,
  ) {
    this.transporter =
      transporter ??
      nodemailer.createTransport({
        host: config.smtpHost,
        port: config.smtpPort,
        secure: config.smtpSecure,
        // Port 587 is plaintext until STARTTLS is negotiated, so require the
        // upgrade instead of silently falling back to an unencrypted session.
        requireTLS: !config.smtpSecure,
        auth:
          config.smtpUser && config.smtpPass
            ? { user: config.smtpUser, pass: config.smtpPass }
            : undefined,
        tls: { minVersion: "TLSv1.2" },
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 20_000,
      });
  }

  private async send(options: {
    to: string;
    subject: string;
    text: string;
    html: string;
    replyTo?: string;
  }): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: this.config.emailFrom,
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html,
        replyTo: options.replyTo,
      });
    } catch (error) {
      // Log the concrete SMTP rejection (code, responseCode, response) so a
      // failing deployment is diagnosable from the platform logs alone.
      this.logger.error(
        {
          emailMode: "smtp",
          smtpHost: this.config.smtpHost,
          smtpPort: this.config.smtpPort,
          smtpSecure: this.config.smtpSecure,
          from: this.config.emailFrom,
          to: options.to,
          subject: options.subject,
          ...smtpErrorDetails(error),
        },
        "SMTP delivery failed. The mail server rejected the message.",
      );
      throw error;
    }
  }

  async sendVerificationEmail(input: VerificationEmailInput): Promise<void> {
    const template = verificationEmail(input);
    await this.send({
      to: input.to,
      subject: template.subject,
      text: template.text,
      html: template.html,
    });
  }

  async sendPasswordResetEmail(input: PasswordResetEmailInput): Promise<void> {
    const template = passwordResetEmail(input);
    await this.send({
      to: input.to,
      subject: template.subject,
      text: template.text,
      html: template.html,
    });
  }

  async sendSignupNotification(input: SignupNotificationInput): Promise<void> {
    if (!this.config.signupNotificationsEnabled) return;
    const template = signupNotificationEmail(input);
    await this.send({
      to: this.config.signupNotificationEmail,
      subject: template.subject,
      text: template.text,
      html: template.html,
      replyTo: input.email,
    });
  }
}

export function createEmailService(config: AppConfig, logger: EmailLogger): EmailService {
  if (config.emailDeliveryMode === "smtp") {
    if (!config.smtpHost) {
      throw new Error("EMAIL_DELIVERY_MODE=smtp requires SMTP_HOST to be configured.");
    }
    if (!config.smtpUser || !config.smtpPass) {
      logger.error(
        { emailMode: "smtp", smtpHost: config.smtpHost, smtpPort: config.smtpPort },
        "SMTP_USER or SMTP_PASS is missing. The mail server will reject authentication; set both credentials as app secrets.",
      );
    }
    logger.info(
      {
        emailMode: "smtp",
        smtpHost: config.smtpHost,
        smtpPort: config.smtpPort,
        smtpSecure: config.smtpSecure,
        from: config.emailFrom,
        signupNotifications: config.signupNotificationsEnabled,
      },
      "Email delivery is configured for SMTP.",
    );
    return new SmtpEmailService(config, logger);
  }

  if (config.isProduction) {
    logger.error(
      { emailMode: "log", smtpHost: config.smtpHost ?? null },
      "SMTP is not configured in production. Verification emails are only written to logs and users cannot complete registration; set SMTP_HOST, SMTP_USER and SMTP_PASS.",
    );
  }
  return new LogEmailService(config, logger);
}

export { LogEmailService, SmtpEmailService };
