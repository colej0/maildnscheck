import Link from "next/link";
import { DmarcGenerator } from "@/components/dmarc-generator";
import { DMARC_TOOLS_UPDATED_ISO, guideDateLabel } from "@/lib/site-dates";
import { FaqSection, MonitorCta, RelatedLinks, Section, TOOL_LINKS, pageMetadata } from "@/components/seo-landing";
import { dmarcGeneratorFaqs as faqs } from "@/content/faqs";

export const metadata = pageMetadata(
  "DMARC Record Generator",
  "Free interactive DMARC record generator. Choose policy, subdomain policy, rua/ruf addresses, and alignment, then copy the _dmarc TXT record.",
  "/dmarc-generator",
);


export default function Page() {
  return (
    <article className="container-dg py-14">
      <p className="text-[var(--accent)] text-sm font-semibold tracking-wide uppercase">Free DMARC tool</p>
      <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mt-3 max-w-3xl">DMARC Record Generator</h1>
      <p className="muted text-sm mt-3"><time dateTime={DMARC_TOOLS_UPDATED_ISO}>Updated {guideDateLabel(DMARC_TOOLS_UPDATED_ISO)}</time></p>
      <p className="muted text-lg mt-4 max-w-2xl">Build a valid DMARC TXT record in your browser. Pick the policy, subdomain policy, reporting addresses, and alignment, then copy the record for _dmarc.yourdomain.com.</p>
      <div className="mt-8"><DmarcGenerator /></div>
      <div className="mt-12 max-w-3xl grid gap-8">
        <Section title="How to use the generator">
          <ol className="grid gap-2 list-decimal pl-5">
            <li>Enter your domain so the host name is filled in.</li>
            <li>Choose p=none if you are starting out. Start with p=none for at least a month, then use p=quarantine for at least another month. Consider p=reject only after at least a month at each stage, once aggregate reports show legitimate mail passing and all your mail is signed with DKIM. If users of the domain post to Internet mailing lists, RFC 9989 section 7.4 recommends against p=reject, because lists can cause legitimate messages to fail DMARC. For such domains, consider staying at p=quarantine.</li>
            <li>Add a rua address so you receive aggregate reports.</li>
            <li>Copy the value and publish it as a TXT record, then verify it with the <Link prefetch={false} href="/dmarc-checker" className="text-[var(--accent-2)] underline">DMARC checker</Link>.</li>
          </ol>
        </Section>
        <Section title="DMARC tags explained">
          <ul className="grid gap-2">
            <li>• <span className="mono">v=DMARC1</span> identifies the record as DMARC and must come first.</li>
            <li>• <span className="mono">p</span> is the policy for the domain: none, quarantine, or reject.</li>
            <li>• <span className="mono">sp</span> is the policy for subdomains.</li>
            <li>• <span className="mono">np</span> is the policy for non-existent subdomains.</li>
            <li>• <span className="mono">psd</span> indicates whether the domain is a public suffix: y, n, or u (default u).</li>
            <li>• <span className="mono">t=y</span> puts the policy in test mode; the default is t=n.</li>
            <li>• <span className="mono">pct</span> is deprecated and was removed in RFC 9989. New records should omit it.</li>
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
