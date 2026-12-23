import Link from "next/link";
import { SpfGenerator } from "@/components/spf-generator";
import { JsonLd } from "@/components/json-ld";
import { FaqSection, MonitorCta, RelatedLinks, Section, TOOL_LINKS, pageMetadata, type Faq } from "@/components/seo-landing";

export const metadata = pageMetadata(
  "SPF Record Generator with 10-Lookup Check",
  "Free interactive SPF record generator. Select your sending services, add custom includes and IPs, choose ~all or -all, and see a live DNS lookup count against the RFC 7208 limit of 10.",
  "/spf-generator",
);

const faqs: Faq[] = [
  { q: "How does the lookup count work?", a: "Each include, a, mx, ptr, exists, and redirect term counts as one DNS lookup, and lookups inside included records count too. The generator resolves included records live over DNS and adds their nested lookups. ip4 and ip6 mechanisms do not count." },
  { q: "What happens if SPF needs more than 10 lookups?", a: "Receivers return a permerror, and SPF may be treated as failed. Remove includes for services you no longer use to get back under the limit." },
  { q: "Should I use ~all or -all?", a: "~all (softfail) marks unauthorized senders but usually still delivers them. -all (hard fail) says unauthorized senders are not permitted. Many domains use ~all while testing and -all once SPF is complete." },
  { q: "I already have an SPF record. Can I add this one?", a: "No. A domain must have only one SPF record. Edit the existing record and merge the senders into it." },
  { q: "Does SPF alone satisfy DMARC?", a: "No. DMARC passes if SPF or DKIM passes and the authenticated domain aligns with the From domain. Set up DKIM as well." },
];

export default function Page() {
  return (
    <article className="container-dg py-14">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebApplication", name: "SPF Record Generator", url: "/spf-generator", applicationCategory: "UtilitiesApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } }} />
      <p className="text-[var(--accent)] text-sm font-semibold tracking-wide uppercase">Free SPF tool</p>
      <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mt-3 max-w-3xl">SPF Record Generator with 10-Lookup Check</h1>
      <p className="muted text-lg mt-4 max-w-2xl">Select the services that send mail for your domain, add custom includes or IP addresses, choose softfail or hard fail, and copy a single SPF TXT record. The DNS lookup count updates as you go.</p>
      <div className="mt-8"><SpfGenerator /></div>
      <div className="mt-12 max-w-3xl grid gap-8">
        <Section title="How to use the generator">
          <ol className="grid gap-2 list-decimal pl-5">
            <li>Check every service that sends mail as your domain, including newsletters, invoices, and support tools.</li>
            <li>Add any other include domains or dedicated sending IPs.</li>
            <li>Watch the lookup count and keep it at or under 10.</li>
            <li>Copy the record, publish it as the domain&apos;s only SPF TXT record, and verify it with the <Link href="/spf-checker" className="text-[var(--accent-2)] underline">SPF checker</Link>.</li>
          </ol>
        </Section>
        <Section title="SPF mechanisms explained">
          <ul className="grid gap-2">
            <li>• <span className="mono">include:</span> authorizes the servers listed in another domain&apos;s SPF record (1 lookup, plus nested lookups).</li>
            <li>• <span className="mono">ip4:</span> and <span className="mono">ip6:</span> authorize specific addresses or ranges (no lookup).</li>
            <li>• <span className="mono">a</span> and <span className="mono">mx</span> authorize the domain&apos;s own A or MX addresses (1 lookup each).</li>
            <li>• <span className="mono">~all</span> softfails other servers; <span className="mono">-all</span> fails them.</li>
          </ul>
        </Section>
      </div>
      <MonitorCta heading="Keep your SPF under the lookup limit as your stack changes" body="Adding a new sending service can push SPF over 10 lookups without any warning. MailDNSCheck re-checks SPF on your monitored domains and alerts you to changes." />
      <FaqSection faqs={faqs} />
      <RelatedLinks links={TOOL_LINKS.filter(([href]) => href !== "/spf-generator")} />
    </article>
  );
}
