export interface VerificationEmailInput {
  to: string;
  name?: string | null;
  verificationUrl: string;
  expiresAt: Date;
}

export interface PasswordResetEmailInput {
  to: string;
  name?: string | null;
  resetUrl: string;
  expiresAt: Date;
}

export interface SignupNotificationInput {
  userId: string;
  email: string;
  name?: string | null;
  verifiedAt: Date;
  requestIp?: string | null;
}

export interface EmailService {
  sendVerificationEmail(input: VerificationEmailInput): Promise<void>;
  sendPasswordResetEmail(input: PasswordResetEmailInput): Promise<void>;
  sendSignupNotification(input: SignupNotificationInput): Promise<void>;
}
