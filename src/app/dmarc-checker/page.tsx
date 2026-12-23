import { Section, ToolLanding, pageMetadata, type Faq } from "@/components/seo-landing";
import Link from "next/link";

export const metadata = pageMetadata(
  "Free DMARC Record Checker & Policy Analyzer",
  "Look up any domain's DMARC record for free. Check the policy (none, quarantine, reject), subdomain policy, pct, alignment mode, and rua/ruf reporting addresses.",
  "/dmarc-checker",
);

const faqs: Faq[] = [
  { q: "Where is a DMARC record published?", a: "DMARC is published as a TXT record at _dmarc.yourdomain.com and starts with v=DMARC1." },
  { q: "What do p=none, p=quarantine, and p=reject mean?", a: "p=none only collects reports. p=quarantine asks receivers to send failing mail to spam. p=reject asks receivers to reject failing mail." },
  { q: "What is DMARC alignment?", a: "DMARC passes when SPF or DKIM passes and the domain it authenticates matches the domain in the From address. adkim and aspf set whether that match must be exact (strict) or can be a subdomain (relaxed)." },
  { q: "Why am I not receiving DMARC reports?", a: "Reports only go to addresses in the rua tag. If rua points to another organization's domain, that domain must publish a record authorizing your domain to send reports there." },
  { q: "Is the DMARC checker free?", a: "Yes. You can check any domain without an account." },
];

export default function Page() {
  return (
    <ToolLanding
      eyebrow="Free DMARC tool"
      h1="Free DMARC Record Checker & Policy Analyzer"
      intro="Enter a domain to look up its _dmarc record and review the policy, subdomain policy, percentage, alignment mode, and reporting addresses in one live scan."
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
          <li>• The percentage tag (pct=) that controls how much failing mail the policy applies to</li>
          <li>• DKIM and SPF alignment modes (adkim, aspf)</li>
          <li>• Aggregate (rua) and forensic (ruf) reporting addresses</li>
        </ul>
      </Section>
      <Section title="Moving from monitoring to enforcement">
        <p>Many domains start at p=none to see who sends mail on their behalf. Once legitimate senders pass SPF or DKIM in alignment, teams typically move to quarantine and then reject. Gmail, Yahoo, and Microsoft have introduced authentication requirements for bulk and other senders, so a missing or broken DMARC record can affect delivery.</p>
        <p>Need a record? Build one with the <Link href="/dmarc-generator" className="text-[var(--accent-2)] underline">DMARC record generator</Link>.</p>
      </Section>
      <Section title="Common DMARC problems">
        <ul className="grid gap-2">
          <li>• <Link href="/errors/dmarc-alignment-failed" className="text-[var(--accent-2)] underline">DMARC alignment failed</Link></li>
          <li>• <Link href="/errors/dmarc-p-none-rejected" className="text-[var(--accent-2)] underline">DMARC p=none and rejected mail</Link></li>
          <li>• <Link href="/errors/dmarc-rua-not-received" className="text-[var(--accent-2)] underline">DMARC rua reports not received</Link></li>
          <li>• <Link href="/errors/550-5-7-515-outlook-dmarc-required" className="text-[var(--accent-2)] underline">Outlook 550 5.7.515 DMARC required</Link></li>
        </ul>
      </Section>
    </ToolLanding>
  );
}
