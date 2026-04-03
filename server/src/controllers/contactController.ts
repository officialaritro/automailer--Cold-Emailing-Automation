import { Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../config/database.js";
import { HttpError } from "../middleware/errorHandler.js";
import { enforcePlanLimits } from "../middleware/planLimits.js";
import type { AuthRequest } from "../middleware/auth.js";

const uploadContactsSchema = z.object({
  contacts: z.array(z.object({
    name: z.string().min(1),
    email: z.string().email(),
    title: z.string().min(1),
    company: z.string().min(1),
  })).min(1).max(10000),
});

const cid = (req: AuthRequest): string => {
  const v = req.params.campaignId || req.params.id;
  return Array.isArray(v) ? v[0] : v;
};

export const uploadContacts = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { contacts } = uploadContactsSchema.parse(req.body);
    await enforcePlanLimits(req.userId!, "add_contacts", contacts.length);
    const campaign = await prisma.campaign.findFirst({ where: { id: cid(req), userId: req.userId! } });
    if (!campaign) throw new HttpError("Campaign not found", 404);
    if (campaign.status !== "DRAFT") throw new HttpError("Can only add contacts to draft campaigns", 400);

    const created = await prisma.campaignContact.createMany({
      data: contacts.map((c) => ({ campaignId: campaign.id, ...c })),
      skipDuplicates: true,
    });

    await prisma.campaign.update({ where: { id: campaign.id }, data: { totalContacts: { increment: created.count } } });
    res.status(201).json({ added: created.count });
  } catch (error) {
    next(error);
  }
};

export const listContacts = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const status = req.query.status as string | undefined;
    const search = req.query.search as string | undefined;

    const campaign = await prisma.campaign.findFirst({ where: { id: cid(req), userId: req.userId! } });
    if (!campaign) throw new HttpError("Campaign not found", 404);

    const where: Record<string, unknown> = { campaignId: campaign.id };
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { company: { contains: search, mode: "insensitive" } },
      ];
    }

    const [contacts, total] = await Promise.all([
      prisma.campaignContact.findMany({ where, orderBy: { createdAt: "asc" }, skip: (page - 1) * limit, take: limit }),
      prisma.campaignContact.count({ where }),
    ]);

    res.json({ contacts, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) {
    next(error);
  }
};

export const deleteContact = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const campaign = await prisma.campaign.findFirst({ where: { id: cid(req), userId: req.userId! } });
    if (!campaign) throw new HttpError("Campaign not found", 404);
    if (campaign.status !== "DRAFT") throw new HttpError("Can only remove contacts from draft campaigns", 400);

    const contactId = Array.isArray(req.params.contactId) ? req.params.contactId[0] : req.params.contactId;
    await prisma.campaignContact.deleteMany({ where: { id: contactId, campaignId: campaign.id } });
    await prisma.campaign.update({ where: { id: campaign.id }, data: { totalContacts: { decrement: 1 } } });
    res.json({ message: "Contact removed" });
  } catch (error) {
    next(error);
  }
};

export const bulkDeleteContacts = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { ids } = z.object({ ids: z.array(z.string()).min(1) }).parse(req.body);
    const campaign = await prisma.campaign.findFirst({ where: { id: cid(req), userId: req.userId! } });
    if (!campaign) throw new HttpError("Campaign not found", 404);
    if (campaign.status !== "DRAFT") throw new HttpError("Can only remove contacts from draft campaigns", 400);

    const deleted = await prisma.campaignContact.deleteMany({ where: { id: { in: ids }, campaignId: campaign.id } });
    await prisma.campaign.update({ where: { id: campaign.id }, data: { totalContacts: { decrement: deleted.count } } });
    res.json({ deleted: deleted.count });
  } catch (error) {
    next(error);
  }
};
