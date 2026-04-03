import crypto from "crypto";
import { prisma } from "../config/database.js";
import { logger } from "../utils/logger.js";

export function generateTrackingToken(campaignId: string, contactId: string): string {
  return crypto.randomBytes(16).toString("hex");
}

export function generateUnsubscribeToken(contactId: string): string {
  return crypto.randomBytes(16).toString("hex");
}

export async function recordOpen(token: string): Promise<void> {
  const tracking = await prisma.emailLog.findFirst({
    where: { messageId: token },
    include: { campaign: true },
  });

  if (!tracking) return;

  await prisma.$transaction([
    prisma.emailLog.updateMany({
      where: { id: tracking.id },
      data: { status: "OPENED" },
    }),
    prisma.campaign.update({
      where: { id: tracking.campaignId },
      data: { openedCount: { increment: 1 } },
    }),
    prisma.campaignContact.updateMany({
      where: { campaignId: tracking.campaignId, email: tracking.contactEmail },
      data: { status: "OPENED", openedAt: new Date() },
    }),
  ]);
}

export async function recordClick(token: string, url: string): Promise<void> {
  const tracking = await prisma.emailLog.findFirst({
    where: { messageId: token },
  });

  if (!tracking) return;

  logger.info(`Click tracked: ${url} for campaign ${tracking.campaignId}`);
}

export function injectTrackingPixel(body: string, campaignId: string, contactId: string): string {
  const trackingUrl = `${process.env.BETTER_AUTH_URL || "http://localhost:3001"}/api/tracking/open/${campaignId}/${contactId}`;
  const pixel = `<img src="${trackingUrl}" width="1" height="1" style="display:none" alt="" />`;
  return body.replace("</body>", `${pixel}</body>`).replace(/$/, pixel);
}

export function injectUnsubscribeLink(body: string, campaignId: string, contactId: string): string {
  const unsubscribeUrl = `${process.env.BETTER_AUTH_URL || "http://localhost:3001"}/api/tracking/unsubscribe/${campaignId}/${contactId}`;
  const link = `\n\n---\nTo unsubscribe from these emails, <a href="${unsubscribeUrl}">click here</a>.`;
  return body + link;
}

export function wrapTrackingLinks(body: string, campaignId: string, contactId: string): string {
  const baseUrl = process.env.BETTER_AUTH_URL || "http://localhost:3001";
  return body.replace(
    /href="(https?:\/\/[^"]+)"/g,
    (match, url) => `href="${baseUrl}/api/tracking/click/${campaignId}/${contactId}?url=${encodeURIComponent(url)}"`
  );
}
