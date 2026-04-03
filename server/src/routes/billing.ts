import { Router, Request as ExpressRequest, Response } from "express";
import Stripe from "stripe";
import { stripe, PLANS } from "../services/stripeService.js";
import { prisma } from "../config/database.js";
import { HttpError } from "../middleware/errorHandler.js";
import type { AuthRequest } from "../middleware/auth.js";
import { logger } from "../utils/logger.js";

const router = Router();

function getSubId(invoice: Record<string, unknown>): string | null {
  const sub = invoice.subscription;
  if (typeof sub === "string") return sub;
  if (sub && typeof sub === "object") return (sub as { id: string }).id;
  return null;
}

// Create checkout session
router.post("/billing/checkout", async (req: AuthRequest, res, next) => {
  try {
    const { plan } = req.body as { plan: string };
    const userId = req.userId!;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { subscription: true },
    });

    if (!user) throw new HttpError("User not found", 404);

    let customerId = user.subscription?.stripeCustomerId;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: { userId },
      });
      customerId = customer.id;

      await prisma.subscription.upsert({
        where: { userId },
        create: { userId, stripeCustomerId: customerId, plan: "FREE", status: "ACTIVE" },
        update: { stripeCustomerId: customerId },
      });
    }

    const planConfig = PLANS[plan as keyof typeof PLANS];
    if (!planConfig || !planConfig.priceId) {
      throw new HttpError("Invalid plan or plan not configured", 400);
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [{ price: planConfig.priceId, quantity: 1 }],
      success_url: `${process.env.FRONTEND_URL}/settings?tab=billing&success=true`,
      cancel_url: `${process.env.FRONTEND_URL}/settings?tab=billing&canceled=true`,
      metadata: { userId, plan },
    });

    res.json({ url: session.url });
  } catch (error) {
    next(error);
  }
});

// Get billing info
router.get("/billing", async (req: AuthRequest, res, next) => {
  try {
    const userId = req.userId!;
    const subscription = await prisma.subscription.findUnique({ where: { userId } });

    if (!subscription) {
      res.json({ plan: "FREE", status: "ACTIVE", currentPeriodEnd: null });
      return;
    }

    res.json({
      plan: subscription.plan,
      status: subscription.status,
      currentPeriodEnd: subscription.currentPeriodEnd,
      stripeCustomerId: subscription.stripeCustomerId,
    });
  } catch (error) {
    next(error);
  }
});

// Create portal session for managing subscription
router.post("/billing/portal", async (req: AuthRequest, res, next) => {
  try {
    const userId = req.userId!;
    const subscription = await prisma.subscription.findUnique({ where: { userId } });

    if (!subscription?.stripeCustomerId) {
      throw new HttpError("No subscription found", 404);
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: subscription.stripeCustomerId,
      return_url: `${process.env.FRONTEND_URL}/settings?tab=billing`,
    });

    res.json({ url: session.url });
  } catch (error) {
    next(error);
  }
});

// Stripe webhook (raw body needed)
router.post("/webhooks/stripe", async (req: ExpressRequest, res: Response) => {
  const sig = req.headers["stripe-signature"] as string;
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET || ""
    );
  } catch {
    res.status(400).json({ error: "Invalid webhook signature" });
    return;
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        const plan = session.metadata?.plan;

        if (userId && plan) {
          const planUpper = plan.toUpperCase() as "FREE" | "PRO" | "ENTERPRISE";
          await prisma.subscription.update({
            where: { userId },
            data: {
              plan: planUpper,
              status: "ACTIVE",
              stripeSubId: typeof session.subscription === "string" ? session.subscription : undefined,
              currentPeriodEnd: new Date(),
            },
          });
          logger.info(`Subscription activated: userId=${userId}, plan=${plan}`);
        }
        break;
      }

      case "invoice.payment_succeeded": {
        const invoice = event.data.object as unknown as Record<string, unknown>;
        const subId = getSubId(invoice);
        if (subId) {
          const sub = await prisma.subscription.findFirst({ where: { stripeSubId: subId } });
          if (sub) {
            const lines = invoice.lines as Record<string, unknown> | undefined;
            const dataArray = lines?.data as Array<Record<string, unknown>> | undefined;
            const period = dataArray?.[0]?.period as Record<string, unknown> | undefined;
            const periodEnd = period?.end as number | undefined;
            await prisma.subscription.update({
              where: { id: sub.id },
              data: { currentPeriodEnd: periodEnd ? new Date(periodEnd * 1000) : undefined },
            });
          }
        }
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as unknown as Record<string, unknown>;
        const subId = getSubId(invoice);
        if (subId) {
          const sub = await prisma.subscription.findFirst({ where: { stripeSubId: subId } });
          if (sub) {
            await prisma.subscription.update({
              where: { id: sub.id },
              data: { status: "PAST_DUE" },
            });
            logger.warn(`Payment failed: subscriptionId=${sub.id}`);
          }
        }
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        await prisma.subscription.updateMany({
          where: { stripeSubId: subscription.id },
          data: { status: "CANCELED", plan: "FREE" },
        });
        logger.info(`Subscription canceled: stripeSubId=${subscription.id}`);
        break;
      }
    }
  } catch (err) {
    logger.error(`Stripe webhook error: ${err instanceof Error ? err.message : "unknown"}`);
  }

  res.json({ received: true });
});

export default router;
