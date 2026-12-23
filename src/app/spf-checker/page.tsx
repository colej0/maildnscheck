import { Section, ToolLanding, pageMetadata, type Faq } from "@/components/seo-landing";
import Link from "next/link";

export const metadata = pageMetadata(
  "Free SPF Record Checker & 10-Lookup Validator",
  "Check any domain's SPF record for free. Validate syntax, detect multiple SPF records, and count recursive DNS lookups against the RFC 7208 limit of 10.",
  "/spf-checker",
);

const faqs: Faq[] = [
  { q: "What does an SPF record do?", a: "SPF (Sender Policy Framework) is a DNS TXT record that lists which mail servers are allowed to send email for your domain. Receiving servers compare the sending IP against that list." },
  { q: "Why is there a 10 DNS lookup limit?", a: "RFC 7208 limits SPF evaluation to 10 DNS-querying mechanisms (include, a, mx, ptr, exists, and redirect). Going over the limit causes a permerror, and receivers may treat SPF as failed." },
  { q: "Can a domain have more than one SPF record?", a: "No. A domain must publish a single SPF record. Two records starting with v=spf1 cause a permerror. Merge all senders into one record instead." },
  { q: "What is the difference between ~all and -all?", a: "~all is a softfail: unauthorized senders are marked but usually still accepted. -all is a hard fail that tells receivers unauthorized senders are not permitted." },
  { q: "Is the SPF checker free?", a: "Yes. You can check any domain without creating an account. Monitoring a domain over time is free for one domain after signup." },
];

export default function Page() {
  return (
    <ToolLanding
      eyebrow="Free SPF tool"
      h1="Free SPF Record Checker & 10-Lookup Validator"
      intro="Enter a domain to look up its SPF record, validate the syntax, catch duplicate records, and count DNS lookups recursively against the RFC 7208 limit of 10."
      path="/spf-checker"
      cta="Check SPF"
      faqs={faqs}
      monitorHeading="SPF breaks quietly when someone adds a new sender"
      monitorBody="MailDNSCheck re-checks your domains on a schedule and alerts you when SPF, DMARC, DKIM, blacklist, or SSL status changes, so a new marketing tool or DNS edit doesn't silently push you past the lookup limit."
    >
      <Section title="What the SPF checker looks at">
        <ul className="grid gap-2">
          <li>• Whether an SPF record exists and starts with v=spf1</li>
          <li>• Whether more than one SPF record is published (a permerror)</li>
          <li>• Recursive DNS lookups from include, a, mx, ptr, exists, and redirect mechanisms</li>
          <li>• Risky endings such as +all, and softfail (~all) versus hard fail (-all)</li>
          <li>• How SPF fits with DMARC, DKIM, blacklists, and SSL in a 0–100 score</li>
        </ul>
      </Section>
      <Section title="How to read your SPF result">
        <p>A healthy record lists every service that sends mail for your domain, stays at or under 10 DNS lookups, and ends with ~all or -all. If the checker reports a permerror, the most common causes are too many lookups or two separate SPF records.</p>
        <p>To reduce lookups, remove includes for services you no longer use, and avoid ptr. If you need to build a record from scratch, use the <Link href="/spf-generator" className="text-[var(--accent-2)] underline">SPF record generator</Link>.</p>
      </Section>
      <Section title="Common SPF problems">
        <ul className="grid gap-2">
          <li>• <Link href="/errors/spf-permerror-too-many-lookups" className="text-[var(--accent-2)] underline">SPF permerror: too many DNS lookups</Link></li>
          <li>• <Link href="/errors/multiple-spf-records-fix" className="text-[var(--accent-2)] underline">Multiple SPF records</Link></li>
          <li>• <Link href="/errors/spf-softfail" className="text-[var(--accent-2)] underline">SPF softfail</Link></li>
          <li>• <Link href="/errors/550-5-7-1-spf-fail" className="text-[var(--accent-2)] underline">550 5.7.1 SPF fail</Link></li>
        </ul>
      </Section>
    </ToolLanding>
  );
}
