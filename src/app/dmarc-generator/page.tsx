import Link from "next/link";
import { DmarcGenerator } from "@/components/dmarc-generator";
import { JsonLd } from "@/components/json-ld";
import { FaqSection, MonitorCta, RelatedLinks, Section, TOOL_LINKS, pageMetadata, type Faq } from "@/components/seo-landing";

export const metadata = pageMetadata(
  "DMARC Record Generator",
  "Free interactive DMARC record generator. Choose policy, subdomain policy, percentage, rua/ruf addresses, and alignment, then copy the _dmarc TXT record.",
  "/dmarc-generator",
);

const faqs: Faq[] = [
  { q: "Which DMARC policy should I start with?", a: "Most domains start with p=none so they can collect reports without affecting delivery. After confirming legitimate senders pass SPF or DKIM in alignment, move to quarantine and then reject." },
  { q: "Where do I publish the generated record?", a: "Add a TXT record with the host _dmarc.yourdomain.com (some DNS hosts only want _dmarc) and paste the generated value." },
  { q: "What does the sp tag do?", a: "sp sets the policy for subdomains. If it is omitted, subdomains use the policy in p." },
  { q: "What is the difference between relaxed and strict alignment?", a: "Relaxed alignment lets a subdomain of the From domain pass. Strict alignment requires an exact domain match. Relaxed is the default." },
  { q: "Can I send DMARC reports to MailDNSCheck?", a: "Yes. On paid plans, MailDNSCheck ingests DMARC aggregate reports. Add dmarc@maildnscheck.com as a rua address, alongside any existing rua address." },
];

export default function Page() {
  return (
    <article className="container-dg py-14">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebApplication", name: "DMARC Record Generator", url: "/dmarc-generator", applicationCategory: "UtilitiesApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } }} />
      <p className="text-[var(--accent)] text-sm font-semibold tracking-wide uppercase">Free DMARC tool</p>
      <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mt-3 max-w-3xl">DMARC Record Generator</h1>
      <p className="muted text-lg mt-4 max-w-2xl">Build a valid DMARC TXT record in your browser. Pick the policy, subdomain policy, percentage, reporting addresses, and alignment, then copy the record for _dmarc.yourdomain.com.</p>
      <div className="mt-8"><DmarcGenerator /></div>
      <div className="mt-12 max-w-3xl grid gap-8">
        <Section title="How to use the generator">
          <ol className="grid gap-2 list-decimal pl-5">
            <li>Enter your domain so the host name is filled in.</li>
            <li>Choose p=none if you are starting out, or quarantine/reject if legitimate senders already pass.</li>
            <li>Add a rua address so you receive aggregate reports.</li>
            <li>Copy the value and publish it as a TXT record, then verify it with the <Link href="/dmarc-checker" className="text-[var(--accent-2)] underline">DMARC checker</Link>.</li>
          </ol>
        </Section>
        <Section title="DMARC tags explained">
          <ul className="grid gap-2">
            <li>• <span className="mono">v=DMARC1</span> identifies the record as DMARC and must come first.</li>
            <li>• <span className="mono">p</span> is the policy for the domain: none, quarantine, or reject.</li>
            <li>• <span className="mono">sp</span> is the policy for subdomains.</li>
            <li>• <span className="mono">pct</span> is the percentage of failing mail the policy applies to (default 100).</li>
            <li>• <span className="mono">rua</span> and <span className="mono">ruf</span> are addresses for aggregate and failure reports.</li>
            <li>• <span className="mono">adkim</span> and <span className="mono">aspf</span> set DKIM and SPF alignment to relaxed (r) or strict (s).</li>
          </ul>
        </Section>
      </div>
      <MonitorCta heading="Verify the record after you publish it, then keep watching it" body="DNS changes, new sending tools, and provider migrations can break DMARC. MailDNSCheck checks your domains on a schedule and alerts you when records change." />
      <FaqSection faqs={faqs} />
      <RelatedLinks links={TOOL_LINKS.filter(([href]) => href !== "/dmarc-generator")} />
    </article>
  );
}
