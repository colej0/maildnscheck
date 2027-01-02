import Link from "next/link";
import type { Metadata } from "next";
import { DomainGrader } from "@/components/domain-grader";
import { SessionPricingTable } from "@/components/session-pricing-table";
import { isStripeConfigured } from "@/lib/env";
import { pageMetadata } from "@/components/seo-landing";
import { TrustSignals } from "@/components/trust-signals";

export const metadata: Metadata = {
  ...pageMetadata(
    "MailDNSCheck — SPF, DKIM & DMARC Checker",
    "Free email deliverability grader plus 24/7 multi-domain DMARC, SPF, DKIM, blacklist, and SSL monitoring.",
    "/",
  ),
  title: { absolute: "MailDNSCheck — SPF, DKIM & DMARC Checker" },
};

export default async function HomePage() {
  return (
    <div>
      <section className="container-dg pt-16 pb-12">
        <p className="text-[var(--accent)] text-sm font-semibold tracking-wide uppercase">Gmail, Yahoo, and Outlook now enforce authentication</p>
        <h1 className="text-4xl md:text-6xl font-semibold tracking-tight mt-3 max-w-3xl">
          Free SPF, DKIM &amp; DMARC checker
        </h1>
        <p className="muted text-lg mt-4 max-w-2xl">
          Grade any domain in seconds. MailDNSCheck checks SPF lookups, DMARC policy, DKIM selectors, blacklists, MTA-STS, BIMI, and TLS expiry, then gives you copy-paste DNS fixes.
        </p>
        <div className="mt-8 max-w-2xl">
          <DomainGrader cta="Run free audit" />
        </div>
        <div className="flex flex-wrap gap-4 mt-6 text-sm muted">
          <span>Free, no signup for one-off checks</span>
          <span>Native DNS + TLS checks</span>
          <span>10 domains for $29/mo</span>
        </div>
        <div className="mt-5">
          <a
            href="https://chromewebstore.google.com/detail/maildnscheck-%E2%80%94-instant-sp/aoaehopgmdmmcafgepphoickaommldok"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost text-sm"
          >
            Add to Chrome — free extension for instant SPF, DKIM &amp; DMARC checks
          </a>
        </div>
      </section>

      <section className="container-dg grid md:grid-cols-3 gap-4">
        {[
          ["SPF 10-lookup limit", "Recursive include counting with permerror detection before Gmail starts rejecting."],
          ["DMARC that actually reports", "Policy, alignment, test mode, rua/ruf, plus inbound RUA XML summaries."],
          ["Agency-scale monitoring", "Flat-rate portfolios, shareable client reports, Slack and email alerts."],
        ].map(([title, body]) => (
          <div key={title} className="card p-5">
            <h2 className="font-semibold">{title}</h2>
            <p className="muted text-sm mt-2">{body}</p>
          </div>
        ))}
      </section>

      <section className="container-dg mt-16">
        <div className="flex items-end justify-between gap-4 mb-6">
          <h2 className="text-2xl font-semibold">Free checkers</h2>
          <Link prefetch={false} href="/guides" className="text-sm muted">Browse setup guides</Link>
        </div>
        <div className="grid md:grid-cols-4 gap-3">
          {[
            ["/dmarc-checker", "DMARC checker"],
            ["/spf-checker", "SPF checker"],
            ["/dkim-checker", "DKIM checker"],
            ["/blacklist-checker", "Blacklist checker"],
          ].map(([href, label]) => (
            <Link prefetch={false} key={href} href={href} className="card p-4 font-medium">{label}</Link>
          ))}
        </div>
      </section>

      <section className="container-dg mt-16">
        <h2 className="text-2xl font-semibold mb-2">Flat-rate monitoring</h2>
        <p className="muted mb-8">
          MailDNSCheck prices the portfolio, not the panic: 10 domains for $29/mo on Starter. For comparison,{" "}
          <a href="https://easydmarc.com/pricing/businesses" rel="nofollow noopener" target="_blank" className="underline underline-offset-4">EasyDMARC&apos;s pricing page</a>{" "}
          lists DMARC Plus at $44.99/mo for 2 domains (as of December 31, 2026).
        </p>
        <SessionPricingTable stripeReady={isStripeConfigured()} />
      </section>
      <section className="container-dg">
        <TrustSignals />
        <div className="card p-6 mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">Monitor your first domain free</h2>
            <p className="muted text-sm mt-2">Daily checks and email alerts for one domain. No credit card required for the free plan.</p>
          </div>
          <Link prefetch={false} href="/signup" className="btn btn-primary shrink-0 text-center">Monitor one domain free</Link>
        </div>
      </section>
    </div>
  );
}
