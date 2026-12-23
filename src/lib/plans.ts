import type { Plan } from "@prisma/client";

export type BillingInterval = "month" | "year";
export type PaidPlan = Exclude<Plan, "FREE">;

export const PLAN_LIMITS: Record<Plan, number> = {
  FREE: 1,
  STARTER: 10,
  AGENCY: 50,
  MSP: 200,
};

export const PLAN_HISTORY_DAYS: Record<Plan, number> = {
  FREE: 7,
  STARTER: 90,
  AGENCY: 365,
  MSP: 730,
};

export const PLANS = [
  {
    id: "FREE" as const,
    name: "Free",
    monthly: 0,
    annualMonthly: 0,
    annualTotal: 0,
    domains: 1,
    blurb: "One monitored domain, daily checks, and email alerts.",
    features: ["Unlimited ad-hoc checks", "1 monitored domain", "Daily DNS / SSL / blacklist checks", "Email alerts", "7-day history"],
  },
  {
    id: "STARTER" as const,
    name: "Starter",
    monthly: 29,
    annualMonthly: 24,
    annualTotal: 288,
    domains: 10,
    blurb: "For founders and small teams sending from a handful of domains.",
    features: ["10 domains", "Hourly checks", "DMARC RUA ingestion", "90-day history", "Slack / Discord / webhook alerts", "Weekly digest"],
  },
  {
    id: "AGENCY" as const,
    name: "Agency",
    monthly: 79,
    annualMonthly: 65,
    annualTotal: 780,
    domains: 50,
    blurb: "Client portfolios with white-label audit links.",
    features: ["50 domains", "15-minute critical checks", "1-year history", "Bulk CSV import", "White-label shareable reports"],
  },
  {
    id: "MSP" as const,
    name: "MSP",
    monthly: 149,
    annualMonthly: 125,
    annualTotal: 1500,
    domains: 200,
    blurb: "Scale monitoring across hundreds of customer domains.",
    features: ["200 domains", "REST API access", "Custom alert thresholds", "2-year history", "White-label reports"],
  },
];

export function priceEnvKey(plan: PaidPlan, interval: BillingInterval) {
  const cadence = interval === "year" ? "ANNUAL" : "MONTHLY";
  return `STRIPE_PRICE_${plan}_${cadence}` as const;
}

export const DEFAULT_STRIPE_PRICE_IDS = {
  STRIPE_PRICE_STARTER_MONTHLY: "price_1UpfkdPCQtKvkWo92DBcSdcd",
  STRIPE_PRICE_STARTER_ANNUAL: "price_1UpfkePCQtKvkWo9lUBFuOCK",
  STRIPE_PRICE_AGENCY_MONTHLY: "price_1UpfkfPCQtKvkWo9IzubSF1E",
  STRIPE_PRICE_AGENCY_ANNUAL: "price_1UpfkgPCQtKvkWo9u5utOa7Q",
  STRIPE_PRICE_MSP_MONTHLY: "price_1UpfkhPCQtKvkWo9HBgMCJZz",
  STRIPE_PRICE_MSP_ANNUAL: "price_1UpfkiPCQtKvkWo9ZFFJjskH",
} as const;

export function stripePriceId(plan: PaidPlan, interval: BillingInterval) {
  const key = priceEnvKey(plan, interval);
  const override = process.env[key]?.trim();
  return override || DEFAULT_STRIPE_PRICE_IDS[key];
}

export function planFromPriceId(priceId: string | null | undefined): Plan | null {
  if (!priceId) return null;
  const entries: Array<[string, Plan]> = [
    [stripePriceId("STARTER", "month"), "STARTER"],
    [stripePriceId("STARTER", "year"), "STARTER"],
    [stripePriceId("AGENCY", "month"), "AGENCY"],
    [stripePriceId("AGENCY", "year"), "AGENCY"],
    [stripePriceId("MSP", "month"), "MSP"],
    [stripePriceId("MSP", "year"), "MSP"],
  ];
  return entries.find(([id]) => id === priceId)?.[1] ?? null;
}

export function canWhiteLabel(plan: Plan) {
  return plan === "AGENCY" || plan === "MSP";
}
