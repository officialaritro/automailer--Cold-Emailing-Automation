import { prisma } from "../config/database.js";
import { PLANS, PlanKey } from "../services/stripeService.js";
import { HttpError } from "../middleware/errorHandler.js";

export async function enforcePlanLimits(userId: string, action: "create_campaign" | "add_contacts", contactCount?: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      subscription: true,
      campaigns: {
        where: { status: { in: ["DRAFT", "SENDING"] } },
        select: { id: true },
      },
    },
  });

  if (!user) throw new HttpError("User not found", 404);

  const planKey = (user.subscription?.plan || "FREE").toLowerCase() as PlanKey;
  const limits = PLANS[planKey];

  if (action === "create_campaign") {
    if (user.campaigns.length >= limits.maxActiveCampaigns) {
      throw new HttpError(
        `Plan limit reached. Your ${limits.name} plan allows ${limits.maxActiveCampaigns === Infinity ? "unlimited" : limits.maxActiveCampaigns} active campaigns.`,
        403
      );
    }
  }

  if (action === "add_contacts" && contactCount) {
    if (contactCount > limits.maxContactsPerCampaign) {
      throw new HttpError(
        `Plan limit reached. Your ${limits.name} plan allows ${limits.maxContactsPerCampaign === Infinity ? "unlimited" : limits.maxContactsPerCampaign.toLocaleString()} contacts per campaign.`,
        403
      );
    }
  }
}
