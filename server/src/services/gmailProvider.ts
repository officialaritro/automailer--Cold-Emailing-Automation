import { google } from "googleapis";
import { prisma } from "../config/database.js";

export async function sendEmailViaGmail(userId: string, to: string, subject: string, body: string): Promise<string> {
  const token = await prisma.gmailToken.findUnique({ where: { userId } });
  if (!token) throw new Error("Gmail not connected for this user");

  const oauth2Client = new google.auth.OAuth2(
    process.env.GMAIL_CLIENT_ID,
    process.env.GMAIL_CLIENT_SECRET,
    process.env.GMAIL_REDIRECT_URI
  );

  oauth2Client.setCredentials({
    access_token: token.accessToken,
    refresh_token: token.refreshToken,
    expiry_date: token.expiresAt.getTime(),
  });

  const gmail = google.gmail({ version: "v1", auth: oauth2Client });

  const encoded = [
    `To: ${to}`,
    `Subject: =?UTF-8?B?${Buffer.from(subject).toString("base64")}?=`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(body).toString("base64"),
  ].join("\r\n");

  const raw = Buffer.from(encoded)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  const result = await gmail.users.messages.send({
    userId: "me",
    requestBody: { raw },
  });

  const messageId = result.data.id || "";

  if (token.expiresAt.getTime() - Date.now() < 5 * 60 * 1000) {
    const { credentials } = await oauth2Client.refreshAccessToken();
    if (credentials.access_token) {
      await prisma.gmailToken.update({
        where: { userId },
        data: {
          accessToken: credentials.access_token,
          refreshToken: credentials.refresh_token || token.refreshToken,
          expiresAt: new Date(credentials.expiry_date || Date.now() + 3600000),
        },
      });
    }
  }

  return messageId;
}
