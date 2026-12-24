import Link from "next/link";
import { DomainGrader } from "@/components/domain-grader";
import { PricingTable } from "@/components/pricing-table";
import { JsonLd } from "@/components/json-ld";
import { appUrl, isStripeConfigured } from "@/lib/env";
import { readSession } from "@/lib/auth";

export default async function HomePage() {
  const session = await readSession();
  return (
    <div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "MailDNSCheck",
          url: appUrl(),
          applicationCategory: "BusinessApplication",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          description: "Multi-domain email deliverability, DMARC, and DNS health monitor.",
        }}
      />
      <section className="container-dg pt-16 pb-12">
        <p className="text-[var(--accent)] text-sm font-semibold tracking-wide uppercase">Gmail, Yahoo, and Outlook now enforce authentication</p>
        <h1 className="text-4xl md:text-6xl font-semibold tracking-tight mt-3 max-w-3xl">
          Know if your mail will land — before customers stop receiving it.
        </h1>
        <p className="muted text-lg mt-4 max-w-2xl">
          Grade any domain in seconds. MailDNSCheck checks SPF lookups, DMARC policy, DKIM selectors, blacklists, MTA-STS, BIMI, and TLS expiry, then gives you copy-paste DNS fixes.
        </p>
        <div className="mt-8 max-w-2xl">
          <DomainGrader cta="Run free audit" />
        </div>
        <div className="flex flex-wrap gap-4 mt-6 text-sm muted">
          <span>No login required</span>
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
          ["DMARC that actually reports", "Policy, alignment, pct, rua/ruf, plus inbound RUA XML summaries."],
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
          <Link href="/guides" className="text-sm muted">Browse setup guides</Link>
        </div>
        <div className="grid md:grid-cols-4 gap-3">
          {[
            ["/tools/dmarc-checker", "DMARC checker"],
            ["/tools/spf-checker", "SPF checker"],
            ["/tools/dkim-checker", "DKIM checker"],
            ["/tools/blacklist-checker", "Blacklist checker"],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="card p-4 font-medium">{label}</Link>
          ))}
        </div>
      </section>

      <section className="container-dg mt-16">
        <h2 className="text-2xl font-semibold mb-2">Flat-rate monitoring</h2>
        <p className="muted mb-8">Incumbents charge $45/mo for two domains. MailDNSCheck prices the portfolio, not the panic.</p>
        <PricingTable loggedIn={Boolean(session)} stripeReady={isStripeConfigured()} />
      </section>
    </div>
  );
}
