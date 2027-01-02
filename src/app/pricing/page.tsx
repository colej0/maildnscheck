import { FaqSection, pageMetadata } from "@/components/seo-landing";
import { pricingFaqs } from "@/content/pricing-faqs";
import { TrustSignals } from "@/components/trust-signals";
import Link from "next/link";
import { SessionPricingTable } from "@/components/session-pricing-table";
import { isStripeConfigured } from "@/lib/env";

export const metadata = pageMetadata(
  "Pricing: Free, Starter, Agency & MSP Plans",
  "MailDNSCheck pricing: free for 1 domain, Starter $29/mo for 10, Agency $79/mo for 50, MSP $149/mo for 200. Save with annual billing.",
  "/pricing",
);

export default async function PricingPage() {
  return (
    <div className="container-dg py-14">
      <h1 className="text-4xl font-semibold">Simple multi-domain pricing</h1>
      <p className="muted mt-3 max-w-2xl">Free for one monitored domain. Paid plans add hourly checks, DMARC RUA ingestion, and agency reporting without per-domain sticker shock.</p>
      <p className="text-sm mt-3 max-w-2xl">
        Cancel anytime from your dashboard. Paid features stay active until the end of the current billing period.{" "}
        <Link prefetch={false} href="/terms" className="underline underline-offset-4">See billing terms</Link>.
      </p>
      <div className="mt-10">
        <SessionPricingTable stripeReady={isStripeConfigured()} />
      </div>
      <FaqSection faqs={pricingFaqs} />
      <TrustSignals />
    </div>
  );
}
