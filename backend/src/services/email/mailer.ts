import nodemailer, { type Transporter } from "nodemailer";
import type { AppConfig } from "../../config/env";
import { signupNotificationEmail, verificationEmail } from "./templates";
import type {
  EmailService,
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
        auth:
          config.smtpUser && config.smtpPass
            ? { user: config.smtpUser, pass: config.smtpPass }
            : undefined,
        tls: { minVersion: "TLSv1.2" },
      });
  }

  private async send(options: {
    to: string;
    subject: string;
    text: string;
    html: string;
    replyTo?: string;
  }): Promise<void> {
    await this.transporter.sendMail({
      from: this.config.emailFrom,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
      replyTo: options.replyTo,
    });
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
    return new SmtpEmailService(config, logger);
  }

  if (config.isProduction) {
    logger.error(
      { emailMode: "log" },
      "SMTP is not configured in production. Verification emails will only be written to logs; set SMTP_HOST and SMTP credentials.",
    );
  }
  return new LogEmailService(config, logger);
}

export { LogEmailService, SmtpEmailService };
