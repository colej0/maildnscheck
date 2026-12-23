import { Section, ToolLanding, pageMetadata, type Faq } from "@/components/seo-landing";
import Link from "next/link";

export const metadata = pageMetadata(
  "Free DKIM Record Lookup & Selector Checker",
  "Look up DKIM records for free. Probe common DKIM selectors, check a custom selector from your email provider, and spot revoked keys.",
  "/dkim-checker",
);

const faqs: Faq[] = [
  { q: "What is a DKIM selector?", a: "A selector is a label that lets a domain publish several DKIM keys. The public key is stored at selector._domainkey.yourdomain.com, and the selector is named in the DKIM-Signature header of each message." },
  { q: "How do I find my DKIM selector?", a: "Check your email provider's DKIM setup page, or open the headers of a message you sent and look for the s= value in the DKIM-Signature header. Enter it in the custom selector field." },
  { q: "Which selectors does the checker try?", a: "It probes common selectors including google, selector1, selector2, default, k1, s1, s2, resend, mail, dkim, mandrill, shopify, klaviyo, and pm, plus any custom selector you enter." },
  { q: "What does a revoked DKIM key look like?", a: "A DKIM record with an empty p= tag means the key has been revoked and signatures using that selector will fail." },
  { q: "Is the DKIM checker free?", a: "Yes. You can check any domain without an account." },
];

export default function Page() {
  return (
    <ToolLanding
      eyebrow="Free DKIM tool"
      h1="Free DKIM Record Lookup & Selector Checker"
      intro="Enter a domain to probe common DKIM selectors and, optionally, a custom selector from your email provider. See which keys are published and whether any have been revoked."
      path="/dkim-checker"
      showSelector
      cta="Check DKIM"
      faqs={faqs}
      monitorHeading="Catch a removed or rotated DKIM key early"
      monitorBody="MailDNSCheck keeps checking DKIM selectors on your monitored domains and alerts you when records change, alongside SPF, DMARC, blacklist, and SSL checks."
    >
      <Section title="What the DKIM checker looks at">
        <ul className="grid gap-2">
          <li>• Common selectors used by major mailbox and sending providers</li>
          <li>• A custom selector you provide</li>
          <li>• Revoked keys, shown by an empty p= tag</li>
          <li>• The published public key record when one is found</li>
        </ul>
      </Section>
      <Section title="Why DKIM lookups depend on the selector">
        <p>Unlike SPF and DMARC, DKIM keys live under a selector name, so a lookup without the right selector can miss a valid key. If no key is found, find the selector from a sent message header and re-run the check with it.</p>
        <p>DKIM also matters for DMARC: a message passes DMARC if DKIM passes and the signing domain aligns with the From domain.</p>
      </Section>
      <Section title="Common DKIM problems">
        <ul className="grid gap-2">
          <li>• <Link href="/errors/dkim-signature-missing" className="text-[var(--accent-2)] underline">DKIM signature missing</Link></li>
          <li>• <Link href="/errors/dkim-body-hash-mismatch" className="text-[var(--accent-2)] underline">DKIM body hash mismatch</Link></li>
          <li>• <Link href="/guides" className="text-[var(--accent-2)] underline">DKIM setup guides by provider</Link></li>
        </ul>
      </Section>
    </ToolLanding>
  );
}
