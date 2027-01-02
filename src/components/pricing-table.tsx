"use client";

import { useState } from "react";
import Link from "next/link";
import { PLANS } from "@/lib/plans";

export function PricingTable({ loggedIn = false, stripeReady = false }: { loggedIn?: boolean; stripeReady?: boolean }) {
  const [annual, setAnnual] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-center gap-3 mb-8">
        <button className={`btn ${!annual ? "btn-primary" : "btn-ghost"}`} onClick={() => setAnnual(false)} type="button">Monthly</button>
        <button className={`btn ${annual ? "btn-primary" : "btn-ghost"}`} onClick={() => setAnnual(true)} type="button">Annual · 2 months free</button>
      </div>
      <div className="grid md:grid-cols-4 gap-4">
        {PLANS.map((plan) => {
          const price = annual ? plan.annualMonthly : plan.monthly;
          const paid = plan.id !== "FREE";
          return (
            <div key={plan.id} className="card p-5 flex flex-col">
              <div className="text-sm muted">{plan.name}</div>
              <div className="text-3xl font-semibold mt-2">${price}<span className="text-base muted">/mo</span></div>
              {annual && paid ? <div className="text-xs muted mt-1">${plan.annualTotal}/year</div> : <div className="text-xs muted mt-1">{plan.domains} domain{plan.domains === 1 ? "" : "s"}</div>}
              <p className="text-sm muted mt-3">{plan.blurb}</p>
              <ul className="text-sm mt-4 grid gap-2 flex-1">
                {plan.features.map((feature) => <li key={feature}>• {feature}</li>)}
              </ul>
              {plan.id === "FREE" ? (
                <Link prefetch={false} href="/signup" className="btn btn-ghost mt-5">Start free</Link>
              ) : loggedIn && stripeReady ? (
                <form action="/api/billing/checkout" method="post" className="mt-5">
                  <input type="hidden" name="plan" value={plan.id} />
                  <input type="hidden" name="interval" value={annual ? "year" : "month"} />
                  <button className="btn btn-primary w-full" type="submit">Upgrade</button>
                </form>
              ) : (
                <Link prefetch={false} href={loggedIn ? "/app/settings" : `/signup?plan=${plan.id.toLowerCase()}&next=${encodeURIComponent(`/checkout/start?plan=${plan.id.toLowerCase()}&interval=${annual ? "year" : "month"}`)}`} className="btn btn-primary mt-5">
                  {stripeReady ? "Start " + plan.name : "Join waitlist"}
                </Link>
              )}
            </div>
          );
        })}
      </div>
      {!stripeReady ? (
        <p className="text-center text-sm muted mt-6">Stripe is not configured yet. Public tools and the free dashboard still work. Paid checkout activates when billing keys are set.</p>
      ) : null}
    </div>
  );
}
