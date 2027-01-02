"use client";

import Link from "next/link";
import { useLoggedIn } from "@/components/session-context";
import { PricingTable } from "@/components/pricing-table";

export function HeaderAccount() {
  const loggedIn = useLoggedIn();
  return loggedIn ? (
    <Link href="/app" className="btn btn-primary text-sm">Dashboard</Link>
  ) : (
    <>
      <Link href="/login" className="btn btn-ghost text-sm">Log in</Link>
      <Link href="/signup" className="btn btn-primary text-sm">Monitor free</Link>
    </>
  );
}

export function SessionPricingTable({ stripeReady }: { stripeReady: boolean }) {
  const loggedIn = useLoggedIn();
  return <PricingTable loggedIn={loggedIn} stripeReady={stripeReady} />;
}
