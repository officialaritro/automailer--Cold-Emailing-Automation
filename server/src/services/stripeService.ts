import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2024-12-18.acacia" as any,
});

export const PLANS = {
  free: {
    name: "Free",
    priceId: "",
    maxContactsPerCampaign: 50,
    maxActiveCampaigns: 1,
    providers: ["GMAIL"] as const,
    tracking: false,
    abTesting: false,
    apiAccess: false,
  },
  pro: {
    name: "Pro",
    priceId: "",
    maxContactsPerCampaign: 5000,
    maxActiveCampaigns: 10,
    providers: ["GMAIL", "OUTLOOK"] as const,
    tracking: true,
    abTesting: true,
    apiAccess: false,
  },
  enterprise: {
    name: "Enterprise",
    priceId: "",
    maxContactsPerCampaign: Infinity,
    maxActiveCampaigns: Infinity,
    providers: ["GMAIL", "OUTLOOK"] as const,
    tracking: true,
    abTesting: true,
    apiAccess: true,
  },
} as const;

export type PlanKey = keyof typeof PLANS;

export function getPlanLimits(plan: PlanKey) {
  return PLANS[plan];
}
