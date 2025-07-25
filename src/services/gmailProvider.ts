import { EmailProvider } from "./emailService";

declare global {
  interface Window {
    gapi: any;
    google: any;
  }
}

export class GmailProvider implements EmailProvider {
  private isAuth = false;
  private gapi: any = null;

  constructor(private clientId: string, private apiKey: string) {}

  async authenticate(): Promise<boolean> {
    try {
      // Load Google API
      await this.loadGoogleAPI();

      // Initialize gapi
      await new Promise<void>((resolve, reject) => {
        window.gapi.load("auth2:client", {
          callback: resolve,
          onerror: reject,
        });
      });

      // Initialize the API client
      await window.gapi.client.init({
        apiKey: this.apiKey,
        clientId: this.clientId,
        discoveryDocs: [
          "https://www.googleapis.com/discovery/v1/apis/gmail/v1/rest",
        ],
        scope: "https://www.googleapis.com/auth/gmail.send",
      });

      const authInstance = window.gapi.auth2.getAuthInstance();

      if (authInstance.isSignedIn.get()) {
        this.isAuth = true;
        return true;
      }

      // Sign in
      const user = await authInstance.signIn();
      this.isAuth = user.isSignedIn();
      return this.isAuth;
    } catch (error) {
      console.error("Gmail authentication failed:", error);
      return false;
    }
  }

  async sendEmail(to: string, subject: string, body: string): Promise<boolean> {
    if (!this.isAuth) {
      throw new Error("Not authenticated with Gmail");
    }

    try {
      const email = [
        'Content-Type: text/html; charset="UTF-8"',
        "MIME-Version: 1.0",
        `To: ${to}`,
        `Subject: ${subject}`,
        "",
        body,
      ].join("\n");

      const encodedEmail = btoa(unescape(encodeURIComponent(email)))
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");

      const response = await window.gapi.client.gmail.users.messages.send({
        userId: "me",
        resource: {
          raw: encodedEmail,
        },
      });

      return response.status === 200;
    } catch (error) {
      console.error("Failed to send email via Gmail:", error);
      return false;
    }
  }

  isAuthenticated(): boolean {
    return this.isAuth;
  }

  disconnect(): void {
    if (window.gapi?.auth2) {
      const authInstance = window.gapi.auth2.getAuthInstance();
      if (authInstance) {
        authInstance.signOut();
      }
    }
    this.isAuth = false;
  }

  private loadGoogleAPI(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (window.gapi) {
        resolve();
        return;
      }

      const script = document.createElement("script");
      script.src = "https://apis.google.com/js/api.js";
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Failed to load Google API"));
      document.head.appendChild(script);
    });
  }
}
