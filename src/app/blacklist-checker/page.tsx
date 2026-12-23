import { Section, ToolLanding, pageMetadata, type Faq } from "@/components/seo-landing";
import Link from "next/link";

export const metadata = pageMetadata(
  "Free Domain & Mail Server Blacklist Checker",
  "Check whether your domain's mail server IPs are listed on major DNS blacklists, including Spamhaus ZEN, SpamCop, Barracuda, and SORBS. Free, no login.",
  "/blacklist-checker",
);

const faqs: Faq[] = [
  { q: "What is an email blacklist?", a: "A DNS blacklist (DNSBL) is a list of IP addresses or domains associated with spam. Many receiving mail servers check these lists and may reject or spam-folder mail from listed senders." },
  { q: "Which blacklists does this checker query?", a: "It resolves the IPv4 addresses behind your domain's MX records and queries Spamhaus ZEN, SpamCop, Barracuda, and SORBS." },
  { q: "Why does the checker look at MX IP addresses?", a: "MX records point to the mail servers that receive mail for a domain. Their IP addresses are a public signal of the domain's mail infrastructure. If a list refuses or rate-limits the query, the result is shown as unavailable rather than listed." },
  { q: "What should I do if an IP is listed?", a: "Find and fix the cause first, such as a compromised account or a misconfigured server, then follow the delisting process published by that blacklist operator." },
  { q: "Is the blacklist checker free?", a: "Yes. You can check any domain without an account." },
];

export default function Page() {
  return (
    <ToolLanding
      eyebrow="Free blacklist tool"
      h1="Free Domain & Mail Server Blacklist Checker"
      intro="Enter a domain to resolve its MX hosts and check their IPv4 addresses against Spamhaus ZEN, SpamCop, Barracuda, and SORBS."
      path="/blacklist-checker"
      cta="Check blacklists"
      faqs={faqs}
      monitorHeading="Blacklist listings can appear between manual checks"
      monitorBody="MailDNSCheck re-checks blacklist status on your monitored domains on a schedule and alerts you when a listing appears or clears."
    >
      <Section title="What the blacklist checker looks at">
        <ul className="grid gap-2">
          <li>• MX records published for the domain</li>
          <li>• IPv4 addresses of those MX hosts (up to 8 addresses)</li>
          <li>• Listings on Spamhaus ZEN, SpamCop, Barracuda, and SORBS</li>
          <li>• Queries that were refused or rate-limited, reported separately from listings</li>
        </ul>
      </Section>
      <Section title="Blacklists and authentication work together">
        <p>A clean blacklist result does not guarantee inbox placement, and good SPF, DKIM, and DMARC setup does not prevent a listing caused by compromised sending. Checking both gives a fuller picture, which is why each result is shown next to the domain&apos;s authentication checks.</p>
      </Section>
      <Section title="Related">
        <ul className="grid gap-2">
          <li>• <Link href="/errors/550-blacklist-rejected" className="text-[var(--accent-2)] underline">550 rejected: blacklisted</Link></li>
        </ul>
      </Section>
    </ToolLanding>
  );
}
