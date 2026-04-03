import { Router, Response } from "express";
import { prisma } from "../config/database.js";
import { logger } from "../utils/logger.js";

const router = Router();

// Open tracking pixel
router.get("/tracking/open/:campaignId/:contactId", async (req, res) => {
  try {
    const { campaignId, contactId } = req.params;

    await prisma.$transaction([
      prisma.campaignContact.updateMany({
        where: { id: contactId, campaignId, status: "SENT" },
        data: { status: "OPENED", openedAt: new Date() },
      }),
      prisma.campaign.updateMany({
        where: { id: campaignId },
        data: { openedCount: { increment: 1 } },
      }),
      prisma.emailLog.create({
        data: {
          campaignId,
          contactEmail: "",
          subject: "",
          status: "OPENED",
        },
      }),
    ]);

    logger.info(`Email opened: campaign=${campaignId}, contact=${contactId}`);
  } catch (err) {
    logger.error(`Tracking open error: ${err instanceof Error ? err.message : "unknown"}`);
  }

  // 1x1 transparent GIF
  const pixel = Buffer.from(
    "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
    "base64"
  );

  res.set({
    "Content-Type": "image/gif",
    "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
    "Pragma": "no-cache",
    "Expires": "0",
  });

  res.send(pixel);
});

// Click tracking redirect
router.get("/tracking/click/:campaignId/:contactId", async (req, res: Response) => {
  try {
    const { campaignId, contactId } = req.params;
    const { url } = req.query;

    if (typeof url === "string") {
      await prisma.emailLog.create({
        data: {
          campaignId,
          contactEmail: "",
          subject: `Clicked: ${url}`,
          status: "OPENED",
        },
      });

      logger.info(`Link clicked: campaign=${campaignId}, contact=${contactId}, url=${url}`);
      res.redirect(url);
    } else {
      res.status(400).json({ error: "Missing url parameter" });
    }
  } catch (err) {
    logger.error(`Tracking click error: ${err instanceof Error ? err.message : "unknown"}`);
    res.status(500).json({ error: "Tracking error" });
  }
});

// Unsubscribe
router.get("/tracking/unsubscribe/:campaignId/:contactId", async (req, res) => {
  try {
    const { campaignId, contactId } = req.params;

    await prisma.campaignContact.update({
      where: { id: contactId, campaignId },
      data: { status: "BOUNCED" },
    });

    logger.info(`Unsubscribed: campaign=${campaignId}, contact=${contactId}`);

    res.send(`
      <!DOCTYPE html>
      <html>
      <head><title>Unsubscribed</title></head>
      <body style="font-family:system-ui,sans-serif;max-width:480px;margin:60px auto;padding:0 20px;text-align:center;">
        <h2>You've been unsubscribed</h2>
        <p>You will no longer receive emails from this campaign.</p>
      </body>
      </html>
    `);
  } catch (err) {
    logger.error(`Unsubscribe error: ${err instanceof Error ? err.message : "unknown"}`);
    res.status(500).json({ error: "Unsubscribe error" });
  }
});

export default router;
