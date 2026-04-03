import { Client } from "@microsoft/microsoft-graph-client";
import "isomorphic-fetch";
import { prisma } from "../config/database.js";

export async function sendEmailViaOutlook(userId: string, to: string, subject: string, body: string): Promise<string> {
  const token = await prisma.outlookToken.findUnique({ where: { userId } });
  if (!token) throw new Error("Outlook not connected for this user");

  const client = Client.init({
    authProvider: async (done) => {
      done(null, token.accessToken);
    },
  });

  const result = await client.api("/me/sendMail").post({
    message: {
      subject,
      body: {
        contentType: "Text",
        content: body,
      },
      toRecipients: [
        {
          emailAddress: { address: to },
        },
      ],
    },
    saveToSentItems: true,
  });

  if (token.expiresAt.getTime() - Date.now() < 5 * 60 * 1000) {
    const refreshRes = await fetch("https://login.microsoftonline.com/common/oauth2/v2.0/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: process.env.OUTLOOK_CLIENT_ID || "",
        client_secret: process.env.OUTLOOK_CLIENT_SECRET || "",
        grant_type: "refresh_token",
        refresh_token: token.refreshToken,
      }),
    });

    if (refreshRes.ok) {
      const data = await refreshRes.json() as Record<string, unknown>;
      await prisma.outlookToken.update({
        where: { userId },
        data: {
          accessToken: data.access_token as string,
          refreshToken: (data.refresh_token as string) || token.refreshToken,
          expiresAt: new Date(Date.now() + (data.expires_in as number) * 1000),
        },
      });
    }
  }

  return result?.id || "";
}
