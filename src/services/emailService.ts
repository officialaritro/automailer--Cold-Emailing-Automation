import { Contact } from "../types/Contact";

export interface EmailProvider {
  authenticate(): Promise<boolean>;
  sendEmail(to: string, subject: string, body: string): Promise<boolean>;
  isAuthenticated(): boolean;
  disconnect(): void;
}

export interface EmailSendResult {
  success: boolean;
  error?: string;
  messageId?: string;
}

export class EmailService {
  private provider: EmailProvider | null = null;

  setProvider(provider: EmailProvider) {
    this.provider = provider;
  }

  async authenticate(): Promise<boolean> {
    if (!this.provider) {
      throw new Error("No email provider set");
    }
    return await this.provider.authenticate();
  }

  async sendEmail(
    contact: Contact,
    subject: string,
    body: string
  ): Promise<EmailSendResult> {
    if (!this.provider) {
      return { success: false, error: "No email provider configured" };
    }

    if (!this.provider.isAuthenticated()) {
      const authenticated = await this.provider.authenticate();
      if (!authenticated) {
        return { success: false, error: "Authentication failed" };
      }
    }

    try {
      const success = await this.provider.sendEmail(
        contact.email,
        subject,
        body
      );
      return { success, messageId: success ? `msg_${Date.now()}` : undefined };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Unknown error occurred",
      };
    }
  }

  isAuthenticated(): boolean {
    return this.provider?.isAuthenticated() ?? false;
  }

  disconnect(): void {
    this.provider?.disconnect();
  }
}
