"use client";

import { useLoggedIn } from "@/components/session-context";
import { PricingTable } from "@/components/pricing-table";

export function SessionPricingTable({ stripeReady }: { stripeReady: boolean }) {
  const loggedIn = useLoggedIn();
  return <PricingTable loggedIn={loggedIn} stripeReady={stripeReady} />;
}
