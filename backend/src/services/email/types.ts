export interface VerificationEmailInput {
  to: string;
  name?: string | null;
  verificationUrl: string;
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
  sendSignupNotification(input: SignupNotificationInput): Promise<void>;
}
