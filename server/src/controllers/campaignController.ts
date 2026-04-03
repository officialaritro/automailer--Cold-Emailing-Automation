import { Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../config/database.js";
import { HttpError } from "../middleware/errorHandler.js";
import { enforcePlanLimits } from "../middleware/planLimits.js";
import type { AuthRequest } from "../middleware/auth.js";
import { addEmailsToQueue } from "../workers/emailWorker.js";

const createCampaignSchema = z.object({
  name: z.string().min(1).max(200),
  provider: z.enum(["GMAIL", "OUTLOOK"]),
  delaySeconds: z.number().int().min(1).max(60).default(5),
  subjectTemplate: z.string().min(1),
  bodyTemplate: z.string().min(1),
  fromName: z.string().optional(),
  fromEmail: z.string().email().optional(),
});

const updateCampaignSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  provider: z.enum(["GMAIL", "OUTLOOK"]).optional(),
  delaySeconds: z.number().int().min(1).max(60).optional(),
  subjectTemplate: z.string().min(1).optional(),
  bodyTemplate: z.string().min(1).optional(),
  fromName: z.string().optional(),
  fromEmail: z.string().email().optional(),
});

const cid = (req: AuthRequest): string => {
  const v = req.params.campaignId || req.params.id;
  return Array.isArray(v) ? v[0] : v;
};

export const createCampaign = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = createCampaignSchema.parse(req.body);
    await enforcePlanLimits(req.userId!, "create_campaign");
    const campaign = await prisma.campaign.create({ data: { ...data, userId: req.userId! } });
    res.status(201).json({ campaign });
  } catch (error) {
    next(error);
  }
};

export const listCampaigns = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const status = req.query.status as string | undefined;
    const where: Record<string, unknown> = { userId: req.userId };
    if (status) where.status = status;

    const [campaigns, total] = await Promise.all([
      prisma.campaign.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: { id: true, name: true, status: true, provider: true, totalContacts: true, sentCount: true, openedCount: true, bouncedCount: true, createdAt: true, startedAt: true, completedAt: true },
      }),
      prisma.campaign.count({ where }),
    ]);

    res.json({ campaigns, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) {
    next(error);
  }
};

export const getCampaign = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const campaign = await prisma.campaign.findFirst({
      where: { id: cid(req), userId: req.userId! },
      include: { _count: { select: { contacts: true, emailLogs: true } } },
    });
    if (!campaign) throw new HttpError("Campaign not found", 404);
    res.json({ campaign });
  } catch (error) {
    next(error);
  }
};

export const updateCampaign = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = updateCampaignSchema.parse(req.body);
    const campaign = await prisma.campaign.findFirst({ where: { id: cid(req), userId: req.userId! } });
    if (!campaign) throw new HttpError("Campaign not found", 404);
    if (campaign.status !== "DRAFT") throw new HttpError("Can only update draft campaigns", 400);
    const updated = await prisma.campaign.update({ where: { id: campaign.id }, data });
    res.json({ campaign: updated });
  } catch (error) {
    next(error);
  }
};

export const deleteCampaign = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const campaign = await prisma.campaign.findFirst({ where: { id: cid(req), userId: req.userId! } });
    if (!campaign) throw new HttpError("Campaign not found", 404);
    if (campaign.status === "SENDING") throw new HttpError("Cannot delete an active campaign", 400);
    await prisma.campaign.delete({ where: { id: campaign.id } });
    res.json({ message: "Campaign deleted" });
  } catch (error) {
    next(error);
  }
};

export const launchCampaign = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const campaign = await prisma.campaign.findFirst({
      where: { id: cid(req), userId: req.userId! },
      include: { contacts: { where: { status: "PENDING" } } },
    });
    if (!campaign) throw new HttpError("Campaign not found", 404);
    if (campaign.status !== "DRAFT") throw new HttpError("Campaign is not in draft status", 400);
    if (campaign.contacts.length === 0) throw new HttpError("Campaign has no contacts", 400);

    const updated = await prisma.campaign.update({
      where: { id: campaign.id },
      data: { status: "SENDING", startedAt: new Date(), totalContacts: campaign.contacts.length },
    });
    const jobsAdded = await addEmailsToQueue(campaign.id, campaign.delaySeconds);
    res.json({ campaign: updated, message: `Campaign launched with ${jobsAdded} emails queued` });
  } catch (error) {
    next(error);
  }
};

export const pauseCampaign = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const campaign = await prisma.campaign.findFirst({ where: { id: cid(req), userId: req.userId! } });
    if (!campaign) throw new HttpError("Campaign not found", 404);
    if (campaign.status !== "SENDING") throw new HttpError("Campaign is not currently sending", 400);
    const updated = await prisma.campaign.update({ where: { id: campaign.id }, data: { status: "PAUSED" } });
    res.json({ campaign: updated, message: "Campaign paused" });
  } catch (error) {
    next(error);
  }
};

export const resumeCampaign = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const campaign = await prisma.campaign.findFirst({ where: { id: cid(req), userId: req.userId! } });
    if (!campaign) throw new HttpError("Campaign not found", 404);
    if (campaign.status !== "PAUSED") throw new HttpError("Campaign is not paused", 400);
    const updated = await prisma.campaign.update({ where: { id: campaign.id }, data: { status: "SENDING" } });
    res.json({ campaign: updated, message: "Campaign resumed" });
  } catch (error) {
    next(error);
  }
};

export const getCampaignStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const campaign = await prisma.campaign.findFirst({ where: { id: cid(req), userId: req.userId! } });
    if (!campaign) throw new HttpError("Campaign not found", 404);

    const [pending, sent, opened, bounced, failed] = await Promise.all([
      prisma.campaignContact.count({ where: { campaignId: campaign.id, status: "PENDING" } }),
      prisma.campaignContact.count({ where: { campaignId: campaign.id, status: "SENT" } }),
      prisma.campaignContact.count({ where: { campaignId: campaign.id, status: "OPENED" } }),
      prisma.campaignContact.count({ where: { campaignId: campaign.id, status: "BOUNCED" } }),
      prisma.campaignContact.count({ where: { campaignId: campaign.id, status: "FAILED" } }),
    ]);

    res.json({
      stats: {
        total: campaign.totalContacts, pending, sent, opened, bounced, failed,
        successRate: campaign.sentCount > 0 ? Math.round((campaign.sentCount / campaign.totalContacts) * 100) : 0,
        openRate: campaign.sentCount > 0 ? Math.round((campaign.openedCount / campaign.sentCount) * 100) : 0,
      },
    });
  } catch (error) {
    next(error);
  }
};
