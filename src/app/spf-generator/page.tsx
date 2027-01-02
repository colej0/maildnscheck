import Link from "next/link";
import { SpfGenerator } from "@/components/spf-generator";
import { FaqSection, MonitorCta, RelatedLinks, Section, TOOL_LINKS, pageMetadata } from "@/components/seo-landing";
import { spfGeneratorFaqs as faqs } from "@/content/faqs";

export const metadata = pageMetadata(
  "SPF Record Generator with 10-Lookup Check",
  "Free interactive SPF record generator. Select your sending services, add custom includes and IPs, choose ~all or -all, and see a live DNS lookup count against the RFC 7208 limit of 10.",
  "/spf-generator",
);


export default function Page() {
  return (
    <article className="container-dg py-14">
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
            <li>Copy the record, publish it as the domain&apos;s only SPF TXT record, and verify it with the <Link prefetch={false} href="/spf-checker" className="text-[var(--accent-2)] underline">SPF checker</Link>.</li>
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
