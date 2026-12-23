import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getStripe } from "@/lib/stripe";
import { appUrl, isStripeConfigured } from "@/lib/env";
import { stripePriceId, type BillingInterval, type PaidPlan } from "@/lib/plans";

function randomSuffix() {
  return Math.random().toString(36).slice(2, 10);
}

export async function POST(request: Request) {
  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: "Stripe is not configured. Set STRIPE_SECRET_KEY to enable checkout." },
      { status: 503 },
    );
  }
  const user = await requireUser();
  if (!user) return NextResponse.redirect(new URL("/login", appUrl()), { status: 303 });

  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json({ error: "Stripe is not configured" }, { status: 503 });
  }

  const contentType = request.headers.get("content-type") || "";
  let plan = "STARTER";
  let interval: BillingInterval = "month";
  if (contentType.includes("application/json")) {
    const body = await request.json().catch(() => ({}));
    plan = String(body.plan || "STARTER").toUpperCase();
    interval = body.interval === "year" ? "year" : "month";
  } else {
    const form = await request.formData();
    plan = String(form.get("plan") || "STARTER").toUpperCase();
    interval = form.get("interval") === "year" ? "year" : "month";
  }

  if (plan !== "STARTER" && plan !== "AGENCY" && plan !== "MSP") {
    return NextResponse.json({ error: "Unknown plan" }, { status: 400 });
  }

  const priceId = stripePriceId(plan as PaidPlan, interval);
  if (!priceId) {
    return NextResponse.json({ error: `Missing price ID for ${plan} ${interval}` }, { status: 503 });
  }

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
    success_url: `${appUrl()}/app/settings?billing=success`,
    cancel_url: `${appUrl()}/pricing`,
    integration_identifier: `maildnscheck-checkout-${randomSuffix()}`,
    metadata: { userId: user.id, plan },
  });

  if (!session.url) return NextResponse.json({ error: "Stripe did not return a checkout URL" }, { status: 502 });
  return NextResponse.redirect(session.url, { status: 303 });
}
