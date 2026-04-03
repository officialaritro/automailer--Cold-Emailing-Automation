export interface EmailSettings {
  subject: string;
  template: string;
  provider: "gmail" | "outlook";
  delayBetweenEmails: number;
}
