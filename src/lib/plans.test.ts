import { afterEach, describe, expect, it } from "vitest";
import { DEFAULT_STRIPE_PRICE_IDS, planFromPriceId, stripePriceId } from "./plans";

const KEYS = Object.keys(DEFAULT_STRIPE_PRICE_IDS);

afterEach(() => {
  for (const key of KEYS) delete process.env[key];
});

describe("Stripe price defaults", () => {
  it("uses the live public price IDs when env overrides are empty", () => {
    for (const key of KEYS) process.env[key] = "";
    expect(stripePriceId("STARTER", "month")).toBe(DEFAULT_STRIPE_PRICE_IDS.STRIPE_PRICE_STARTER_MONTHLY);
    expect(stripePriceId("MSP", "year")).toBe(DEFAULT_STRIPE_PRICE_IDS.STRIPE_PRICE_MSP_ANNUAL);
    expect(planFromPriceId(DEFAULT_STRIPE_PRICE_IDS.STRIPE_PRICE_AGENCY_MONTHLY)).toBe("AGENCY");
  });

  it("prefers an explicit env override", () => {
    process.env.STRIPE_PRICE_STARTER_MONTHLY = "price_override";
    expect(stripePriceId("STARTER", "month")).toBe("price_override");
    expect(planFromPriceId("price_override")).toBe("STARTER");
  });
});
