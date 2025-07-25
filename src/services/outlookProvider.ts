import { PublicClientApplication, AccountInfo } from "@azure/msal-browser";
import { Client } from "@microsoft/microsoft-graph-client";
import { EmailProvider } from "./emailService";

export class OutlookProvider implements EmailProvider {
  private msalInstance: PublicClientApplication;
  private graphClient: Client | null = null;
  private account: AccountInfo | null = null;

  constructor(clientId: string) {
    this.msalInstance = new PublicClientApplication({
      auth: {
        clientId: clientId,
        authority: "https://login.microsoftonline.com/common",
        redirectUri: window.location.origin,
      },
      cache: {
        cacheLocation: "localStorage",
        storeAuthStateInCookie: false,
      },
    });
  }

  async authenticate(): Promise<boolean> {
    try {
      await this.msalInstance.initialize();

      const accounts = this.msalInstance.getAllAccounts();
      if (accounts.length > 0) {
        this.account = accounts[0];
        this.initializeGraphClient();
        return true;
      }

      // Interactive login
      const loginResponse = await this.msalInstance.loginPopup({
        scopes: ["https://graph.microsoft.com/Mail.Send"],
        prompt: "select_account",
      });

      this.account = loginResponse.account;
      this.initializeGraphClient();
      return true;
    } catch (error) {
      console.error("Outlook authentication failed:", error);
      return false;
    }
  }

  async sendEmail(to: string, subject: string, body: string): Promise<boolean> {
    if (!this.graphClient || !this.account) {
      throw new Error("Not authenticated with Outlook");
    }

    try {
      const message = {
        subject: subject,
        body: {
          contentType: "HTML",
          content: body,
        },
        toRecipients: [
          {
            emailAddress: {
              address: to,
            },
          },
        ],
      };

      await this.graphClient.api("/me/sendMail").post({
        message: message,
      });

      return true;
    } catch (error) {
      console.error("Failed to send email via Outlook:", error);
      return false;
    }
  }

  isAuthenticated(): boolean {
    return this.account !== null && this.graphClient !== null;
  }

  disconnect(): void {
    if (this.account) {
      this.msalInstance.logoutPopup({
        account: this.account,
      });
    }
    this.account = null;
    this.graphClient = null;
  }

  private initializeGraphClient(): void {
    if (!this.account) return;

    this.graphClient = Client.init({
      authProvider: async (done) => {
        try {
          const response = await this.msalInstance.acquireTokenSilent({
            scopes: ["https://graph.microsoft.com/Mail.Send"],
            account: this.account!,
          });
          done(null, response.accessToken);
        } catch (error) {
          console.error("Token acquisition failed:", error);
          done(error, null);
        }
      },
    });
  }
}
