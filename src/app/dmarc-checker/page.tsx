import { Section, ToolLanding, pageMetadata } from "@/components/seo-landing";
import Link from "next/link";
import { dmarcCheckerFaqs as faqs } from "@/content/faqs";

export const metadata = pageMetadata(
  "Free DMARC Record Checker & Policy Analyzer",
  "Look up any domain's DMARC record for free. Check the policy (none, quarantine, reject), subdomain policy, test mode, alignment mode, and rua/ruf reporting addresses.",
  "/dmarc-checker",
);


export default function Page() {
  return (
    <ToolLanding
      eyebrow="Free DMARC tool"
      h1="Free DMARC Record Checker & Policy Analyzer"
      intro="Enter a domain to look up its _dmarc record and review the policy, subdomain policy, test mode, alignment mode, and reporting addresses in one live scan."
      path="/dmarc-checker"
      cta="Check DMARC"
      faqs={faqs}
      monitorHeading="Know when your DMARC policy or reports change"
      monitorBody="MailDNSCheck monitors DMARC alongside SPF, DKIM, blacklists, and SSL, alerts you to DNS changes, and summarizes inbound DMARC aggregate (RUA) reports on paid plans."
    >
      <Section title="What the DMARC checker looks at">
        <ul className="grid gap-2">
          <li>• Whether a DMARC record exists at _dmarc.yourdomain.com</li>
          <li>• The policy (p=) and subdomain policy (sp=)</li>
          <li>• The RFC 9989 tags np= (policy for non-existent subdomains), psd= (whether the domain is a public suffix), and t= (test mode)</li>
          <li>• The deprecated pct= tag, which is accepted and reported as a notice rather than an error</li>
          <li>• DKIM and SPF alignment modes (adkim, aspf)</li>
          <li>• Aggregate (rua) and forensic (ruf) reporting addresses</li>
        </ul>
      </Section>
      <Section title="Moving from monitoring to enforcement">
        <p>Many domains start at p=none with a rua address to see who sends mail on their behalf. Start with p=none for at least a month, then use p=quarantine for at least another month. Consider p=reject only after at least a month at each stage, once aggregate reports show legitimate mail passing and all your mail is signed with DKIM. If users of the domain post to Internet mailing lists, RFC 9989 section 7.4 recommends against p=reject, because lists can cause legitimate messages to fail DMARC. For such domains, consider staying at p=quarantine. Gmail, Yahoo, and Microsoft have introduced authentication requirements for bulk and other senders, so a missing or broken DMARC record can affect delivery.</p>
        <p>Need a record? Build one with the <Link prefetch={false} href="/dmarc-generator" className="text-[var(--accent-2)] underline">DMARC record generator</Link>.</p>
      </Section>
      <Section title="Common DMARC problems">
        <ul className="grid gap-2">
          <li>• <Link prefetch={false} href="/errors/dmarc-alignment-failed" className="text-[var(--accent-2)] underline">DMARC alignment failed</Link></li>
          <li>• <Link prefetch={false} href="/errors/dmarc-p-none-rejected" className="text-[var(--accent-2)] underline">DMARC p=none and rejected mail</Link></li>
          <li>• <Link prefetch={false} href="/errors/dmarc-rua-not-received" className="text-[var(--accent-2)] underline">DMARC rua reports not received</Link></li>
          <li>• <Link prefetch={false} href="/errors/550-5-7-515-outlook-dmarc-required" className="text-[var(--accent-2)] underline">Outlook 550 5.7.515 DMARC required</Link></li>
        </ul>
      </Section>
    </ToolLanding>
  );
}
