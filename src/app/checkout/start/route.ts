import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getStripe } from "@/lib/stripe";
import { appUrl, isStripeConfigured } from "@/lib/env";
import { stripePriceId, type BillingInterval, type PaidPlan } from "@/lib/plans";

export const dynamic = "force-dynamic";

const PAID_PLANS: PaidPlan[] = ["STARTER", "AGENCY", "MSP"];

function randomSuffix() {
  return Math.random().toString(36).slice(2, 10);
}

/**
 * GET /checkout/start?plan=starter&interval=month
 *
 * Continues a paid-plan choice after sign-up or log-in. Pricing buttons for
 * logged-out visitors link to /signup?plan=...&next=/checkout/start?..., and
 * this route opens Stripe Checkout for the chosen plan once a session exists.
 * It creates an unpaid Checkout Session only; nothing is charged here.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const plan = String(url.searchParams.get("plan") || "starter").toUpperCase() as PaidPlan;
  const interval: BillingInterval = url.searchParams.get("interval") === "year" ? "year" : "month";
  const base = appUrl();

  if (!PAID_PLANS.includes(plan)) {
    return NextResponse.redirect(`${base}/pricing`, 303);
  }

  const self = `/checkout/start?plan=${plan.toLowerCase()}&interval=${interval}`;
  const user = await requireUser();
  if (!user) {
    const signup = new URL(`${base}/signup`);
    signup.searchParams.set("plan", plan.toLowerCase());
    signup.searchParams.set("next", self);
    return NextResponse.redirect(signup.toString(), 303);
  }

  if (user.plan === plan) {
    return NextResponse.redirect(`${base}/app/settings?billing=already-subscribed`, 303);
  }

  const stripe = isStripeConfigured() ? getStripe() : null;
  const priceId = stripePriceId(plan, interval);
  if (!stripe || !priceId) {
    return NextResponse.redirect(`${base}/pricing?checkout=unavailable`, 303);
  }

  try {
    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({ email: user.email, metadata: { userId: user.id } });
      customerId = customer.id;
      await prisma.user.update({ where: { id: user.id }, data: { stripeCustomerId: customerId } });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${base}/app/settings?billing=success`,
      cancel_url: `${base}/pricing`,
      integration_identifier: `maildnscheck-checkout-${randomSuffix()}`,
      metadata: { userId: user.id, plan },
    });
    if (!session.url) return NextResponse.redirect(`${base}/pricing?checkout=error`, 303);
    return NextResponse.redirect(session.url, 303);
  } catch (error) {
    console.error("checkout/start failed", error);
    return NextResponse.redirect(`${base}/pricing?checkout=error`, 303);
  }
}
