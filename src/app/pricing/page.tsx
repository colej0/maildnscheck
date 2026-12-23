import { PricingTable } from "@/components/pricing-table";
import { isStripeConfigured } from "@/lib/env";
import { readSession } from "@/lib/auth";

export const metadata = { title: "Pricing" };

export default async function PricingPage() {
  const session = await readSession();
  return (
    <div className="container-dg py-14">
      <h1 className="text-4xl font-semibold">Simple multi-domain pricing</h1>
      <p className="muted mt-3 max-w-2xl">Free for one monitored domain. Paid plans add hourly checks, DMARC RUA ingestion, and agency reporting without per-domain sticker shock.</p>
      <div className="mt-10">
        <PricingTable loggedIn={Boolean(session)} stripeReady={isStripeConfigured()} />
      </div>
    </div>
  );
}
