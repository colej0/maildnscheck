import type { Metadata } from "next";
import { pageMetadata } from "@/components/seo-landing";
import Link from "next/link";
import { DMARC_RUA_EMAIL, SUPPORT_EMAIL } from "@/lib/env";

export const metadata: Metadata = pageMetadata("Support & Contact", "Get help with MailDNSCheck: contact support, set up DMARC RUA reporting, understand DNS propagation, and manage billing.", "/support");

const linkClass = "underline underline-offset-4";

const faqs = [
  {
    q: "How do I set up DMARC RUA reporting?",
    a: "Open the domain in your MailDNSCheck dashboard and copy its domain-specific reporting address (dmarc+<token>@maildnscheck.com). Add it to the rua tag of your _dmarc TXT record, for example: v=DMARC1; p=none; rua=mailto:dmarc+<token>@maildnscheck.com. Mailbox providers send aggregate reports to that address, which MailDNSCheck receives on behalf of " + DMARC_RUA_EMAIL + " and summarizes in your dashboard. Reports usually start arriving within 24 to 48 hours.",
  },
  {
    q: "I changed my DNS records. Why does the check still show the old result?",
    a: "DNS changes take time to propagate. Most updates are visible within minutes, but depending on record TTLs and resolver caches, propagation can take up to 24 to 48 hours. Run the check again later, or trigger a re-check from your dashboard, once the change has had time to spread.",
  },
  {
    q: "How do I cancel my subscription?",
    a: "Go to Dashboard, then Settings, and open the Stripe customer portal to cancel or change your plan. You can cancel anytime; paid features stay active until the end of the current billing period. If you cannot access the portal, email us and we will cancel it for you.",
  },
  {
    q: "Is the Chrome extension free, and what data does it collect?",
    a: "Yes, the MailDNSCheck Chrome extension is free. It performs read-only DNS-over-HTTPS lookups for the active tab's domain and collects zero browsing history or personal data. See our Privacy Policy for details.",
  },
];

export default function SupportPage() {
  return (
    <div className="container-dg py-14 max-w-3xl">
      <p className="text-sm text-[var(--accent)] font-semibold">Help</p>
      <h1 className="text-4xl font-semibold mt-2">Support &amp; Contact</h1>
      <p className="muted mt-4">
        Need help with MailDNSCheck on <a href="https://maildnscheck.com" className={linkClass}>maildnscheck.com</a> or the Chrome extension? Email us
        and we will get back to you as soon as we can.
      </p>

      <div className="card p-6 mt-8">
        <div className="text-sm muted">Email support</div>
        <a href={`mailto:${SUPPORT_EMAIL}`} className="text-2xl font-semibold mt-1 inline-block text-[var(--accent)]">{SUPPORT_EMAIL}</a>
        <p className="muted text-sm mt-3">Include the domain you are checking and, if relevant, a screenshot so we can help faster.</p>
        <a href={`mailto:${SUPPORT_EMAIL}`} className="btn btn-primary mt-5">Email support</a>
      </div>

      <h2 className="text-2xl font-semibold mt-10">Quick links</h2>
      <div className="grid sm:grid-cols-3 gap-3 mt-4">
        <Link prefetch={false} href="/pricing" className="card p-4">
          <div className="font-medium">Pricing</div>
          <div className="text-sm muted mt-1">Free, Starter, Agency, and MSP plans</div>
        </Link>
        <Link prefetch={false} href="/privacy" className="card p-4">
          <div className="font-medium">Privacy Policy</div>
          <div className="text-sm muted mt-1">How we handle data</div>
        </Link>
        <Link prefetch={false} href="/terms" className="card p-4">
          <div className="font-medium">Terms of Service</div>
          <div className="text-sm muted mt-1">Rules for using MailDNSCheck</div>
        </Link>
      </div>

      <h2 className="text-2xl font-semibold mt-10">Frequently asked questions</h2>
      <div className="grid gap-3 mt-4">
        {faqs.map((faq) => (
          <div key={faq.q} className="card p-4">
            <div className="font-medium">{faq.q}</div>
            <p className="muted text-sm mt-2">{faq.a}</p>
          </div>
        ))}
      </div>

      <h2 className="text-2xl font-semibold mt-10" id="rest-api">REST API (MSP plan)</h2>
      <div className="card p-5 mt-4 grid gap-3 text-sm">
        <p className="muted">
          The MSP plan ($149/mo or $1,500/yr) includes REST API access. Create an API key in{" "}
          <Link prefetch={false} href="/app/settings#api-keys" className={linkClass}>Settings</Link>, then send it as a Bearer token.
          Keys are shown once and stored only as a SHA-256 hash; revoke a key anytime from Settings.
        </p>
        <pre tabIndex={0} role="region" aria-label="REST API example request" className="mono text-xs overflow-x-auto whitespace-pre">{`curl -H "Authorization: Bearer mdc_live_YOUR_API_KEY" \\
  "https://maildnscheck.com/api/v1/check?domain=example.com&selector=google"`}</pre>
        <ul className="grid gap-1 muted">
          <li><span className="mono">domain</span> (required): the domain to check, for example <span className="mono">example.com</span>.</li>
          <li><span className="mono">selector</span> (optional): a custom DKIM selector to check in addition to common selectors.</li>
          <li>Response JSON: <span className="mono">domain</span>, <span className="mono">score</span>, <span className="mono">grade</span>, <span className="mono">spf</span>, <span className="mono">dmarc</span>, <span className="mono">dkim</span>, <span className="mono">mx</span>, <span className="mono">blacklists</span>, <span className="mono">issues</span>, <span className="mono">fixes</span>, <span className="mono">checkedAt</span>.</li>
          <li>Errors: <span className="mono">401</span> missing, invalid, or revoked key; <span className="mono">403</span> account is not on the MSP plan; <span className="mono">400</span> invalid domain or selector; <span className="mono">429</span> over 60 requests per minute per key.</li>
        </ul>
      </div>

      <p className="muted mt-8 text-sm">
        More reading: <Link prefetch={false} href="/guides" className={linkClass}>setup guides</Link> and <Link prefetch={false} href="/errors" className={linkClass}>bounce fixes</Link>.
      </p>
    </div>
  );
}
