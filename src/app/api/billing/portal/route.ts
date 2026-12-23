import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { getStripe } from "@/lib/stripe";
import { appUrl, isStripeConfigured } from "@/lib/env";

export async function POST() {
  if (!isStripeConfigured()) {
    return NextResponse.json({ error: "Stripe is not configured" }, { status: 503 });
  }
  const user = await requireUser();
  if (!user) return NextResponse.redirect(new URL("/login", appUrl()), { status: 303 });
  if (!user.stripeCustomerId) {
    return NextResponse.redirect(new URL("/pricing", appUrl()), { status: 303 });
  }
  const stripe = getStripe();
  if (!stripe) return NextResponse.json({ error: "Stripe is not configured" }, { status: 503 });
  const portal = await stripe.billingPortal.sessions.create({
    customer: user.stripeCustomerId,
    return_url: `${appUrl()}/app/settings`,
  });
  return NextResponse.redirect(portal.url, { status: 303 });
}
