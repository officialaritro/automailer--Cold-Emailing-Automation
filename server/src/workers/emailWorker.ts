import { Queue, Worker, Job } from "bullmq";
import { redisConnection } from "../config/redis.js";
import { prisma } from "../config/database.js";
import { logger } from "../utils/logger.js";
import { sendEmailViaGmail } from "../services/gmailProvider.js";
import { sendEmailViaOutlook } from "../services/outlookProvider.js";
import { injectTrackingPixel, injectUnsubscribeLink, wrapTrackingLinks } from "../services/trackingService.js";

export interface EmailJobData {
  campaignId: string;
  contactId: string;
  contact: {
    name: string;
    email: string;
    title: string;
    company: string;
  };
  subject: string;
  body: string;
  provider: "GMAIL" | "OUTLOOK";
  userId: string;
}

export const emailQueue = new Queue("email-sending", {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 5000,
    },
    removeOnComplete: 100,
    removeOnFail: 50,
  },
});

export const emailWorker = new Worker<EmailJobData>(
  "email-sending",
  async (job: Job<EmailJobData>) => {
    const { campaignId, contactId, contact, subject, body, provider, userId } = job.data;

    logger.info(`Sending email to ${contact.email} for campaign ${campaignId}`, {
      jobId: job.id,
      attempt: job.attemptsMade + 1,
    });

    try {
      // Inject tracking elements into the email body
      let trackedBody = injectTrackingPixel(body, campaignId, contactId);
      trackedBody = injectUnsubscribeLink(trackedBody, campaignId, contactId);
      trackedBody = wrapTrackingLinks(trackedBody, campaignId, contactId);

      let messageId: string;

      if (provider === "GMAIL") {
        messageId = await sendEmailViaGmail(userId, contact.email, subject, trackedBody);
      } else {
        messageId = await sendEmailViaOutlook(userId, contact.email, subject, trackedBody);
      }

      await prisma.$transaction([
        prisma.campaignContact.update({
          where: { id: contactId },
          data: { status: "SENT", sentAt: new Date() },
        }),
        prisma.campaign.update({
          where: { id: campaignId },
          data: { sentCount: { increment: 1 } },
        }),
        prisma.emailLog.create({
          data: {
            campaignId,
            contactEmail: contact.email,
            subject,
            status: "SENT",
            messageId,
          },
        }),
      ]);

      logger.info(`Email sent successfully to ${contact.email}`, { messageId });
    } catch (error) {
      logger.error(`Failed to send email to ${contact.email}`, {
        error: error instanceof Error ? error.message : "Unknown error",
      });

      await prisma.campaignContact.update({
        where: { id: contactId },
        data: {
          status: "FAILED",
          error: error instanceof Error ? error.message : "Unknown error",
        },
      });

      await prisma.emailLog.create({
        data: {
          campaignId,
          contactEmail: contact.email,
          subject,
          status: "FAILED",
          error: error instanceof Error ? error.message : "Unknown error",
        },
      });

      throw error;
    }
  },
  {
    connection: redisConnection,
    concurrency: 5,
  }
);

emailWorker.on("completed", (job) => {
  logger.info(`Job ${job.id} completed`);
});

emailWorker.on("failed", (job, err) => {
  logger.error(`Job ${job?.id} failed: ${err.message}`);
});

export async function addEmailsToQueue(
  campaignId: string,
  delaySeconds: number
): Promise<number> {
  const contacts = await prisma.campaignContact.findMany({
    where: { campaignId, status: "PENDING" },
  });

  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
  });

  if (!campaign) {
    throw new Error("Campaign not found");
  }

  const jobs = contacts.map((contact, index) => ({
    name: "send-email" as const,
    data: {
      campaignId,
      contactId: contact.id,
      contact: {
        name: contact.name,
        email: contact.email,
        title: contact.title,
        company: contact.company,
      },
      subject: campaign.subjectTemplate
        .replace("{name}", contact.name)
        .replace("{company}", contact.company)
        .replace("{title}", contact.title)
        .replace("{email}", contact.email),
      body: campaign.bodyTemplate
        .replace("{name}", contact.name)
        .replace("{company}", contact.company)
        .replace("{title}", contact.title)
        .replace("{email}", contact.email),
      provider: campaign.provider,
      userId: campaign.userId,
    },
    opts: {
      delay: index * delaySeconds * 1000,
    },
  }));

  await emailQueue.addBulk(jobs);

  return jobs.length;
}
