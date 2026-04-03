import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { User, CreditCard, Shield, Check, ArrowUpRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import Layout from "../components/layout/Layout";
import { authClient } from "../lib/auth-client";
import { Badge } from "../components/ui/badge";
import { cn } from "../lib/utils";

const PLANS = [
  {
    key: "free",
    name: "Free",
    price: "$0",
    period: "/month",
    description: "Get started with basic email campaigns",
    features: ["50 contacts per campaign", "1 active campaign", "Gmail only", "Basic templates", "No tracking"],
    cta: "Current Plan",
    highlight: false,
  },
  {
    key: "pro",
    name: "Pro",
    price: "$29",
    period: "/month",
    description: "For growing teams that need more power",
    features: ["5,000 contacts per campaign", "10 active campaigns", "Gmail + Outlook", "All templates + custom", "Open/click tracking", "A/B testing", "Priority support"],
    cta: "Upgrade to Pro",
    highlight: true,
  },
  {
    key: "enterprise",
    name: "Enterprise",
    price: "$99",
    period: "/month",
    description: "For organizations with advanced needs",
    features: ["Unlimited contacts", "Unlimited campaigns", "All providers", "API access", "White-label", "Dedicated support", "Custom integrations"],
    cta: "Contact Sales",
    highlight: false,
  },
];

const SettingsPage: React.FC = () => {
  const { data: session } = authClient.useSession();
  const [searchParams] = useSearchParams();
  const [billingInfo, setBillingInfo] = useState<{ plan: string; status: string; currentPeriodEnd: string | null } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (searchParams.get("success")) toast.success("Subscription activated successfully!");
    if (searchParams.get("canceled")) toast.info("Checkout was canceled.");
    loadBilling();
  }, [searchParams]);

  const loadBilling = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/billing`, {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setBillingInfo(data);
      }
    } catch {
      // Silent
    }
  };

  const handleCheckout = async (plan: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/billing/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ plan }),
      });
      if (!res.ok) throw new Error("Failed to create checkout session");
      const { url } = await res.json();
      if (url) window.location.href = url;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePortal = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:3001"}/api/billing/portal`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create portal session");
      const { url } = await res.json();
      if (url) window.location.href = url;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Portal failed");
    }
  };

  const currentPlan = (billingInfo?.plan || "FREE").toLowerCase();

  return (
    <Layout>
      <div className="max-w-4xl">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground mb-6">Settings</h1>

        {/* Profile */}
        <div className="surface-raised p-6 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <User className="size-5 text-primary" />
            <h2 className="text-lg font-medium text-foreground">Profile</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="label mb-1.5 block">Name</label>
              <input type="text" value={session?.user.name || ""} className="input" readOnly />
            </div>
            <div>
              <label className="label mb-1.5 block">Email</label>
              <input type="email" value={session?.user.email || ""} className="input" readOnly />
            </div>
          </div>
        </div>

        {/* Billing / Plans */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-6">
            <CreditCard className="size-5 text-primary" />
            <h2 className="text-lg font-medium text-foreground">Billing & Plans</h2>
          </div>

          {billingInfo && (
            <div className="flex items-center gap-3 mb-6">
              <span className="text-sm text-muted-foreground">Current plan:</span>
              <Badge variant={currentPlan === "free" ? "default" : "primary"} className="capitalize">
                {billingInfo.plan.toLowerCase()}
              </Badge>
              {billingInfo.status !== "ACTIVE" && (
                <Badge variant="destructive">{billingInfo.status}</Badge>
              )}
              {currentPlan !== "free" && (
                <button onClick={handlePortal} className="btn-ghost btn-sm ml-auto">
                  Manage Subscription <ArrowUpRight className="size-3" />
                </button>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PLANS.map((plan) => {
              const isCurrent = currentPlan === plan.key;
              return (
                <div
                  key={plan.key}
                  className={cn(
                    "surface-raised p-6 flex flex-col relative",
                    plan.highlight && "border-primary/50"
                  )}
                >
                  {plan.highlight && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge variant="primary">Most Popular</Badge>
                    </div>
                  )}
                  <div className="mb-4">
                    <h3 className="font-semibold text-foreground">{plan.name}</h3>
                    <div className="flex items-baseline gap-1 mt-2">
                      <span className="text-3xl font-bold text-foreground">{plan.price}</span>
                      <span className="text-sm text-muted-foreground">{plan.period}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">{plan.description}</p>
                  </div>

                  <ul className="space-y-2 mb-6 flex-1">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <Check className="size-4 text-success shrink-0 mt-0.5" />
                        {f}
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => plan.key !== "free" && handleCheckout(plan.key)}
                    disabled={isCurrent || isLoading}
                    className={cn(
                      "btn-md w-full",
                      isCurrent ? "btn-secondary opacity-60 cursor-not-allowed" : plan.highlight ? "btn-primary" : "btn-secondary"
                    )}
                  >
                    {isLoading ? <Loader2 className="size-4 animate-spin" /> : isCurrent ? "Current Plan" : plan.cta}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Security */}
        <div className="surface-raised p-6">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="size-5 text-primary" />
            <h2 className="text-lg font-medium text-foreground">Security</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            Two-factor authentication and session management coming soon.
          </p>
        </div>
      </div>
    </Layout>
  );
};

export default SettingsPage;
