import Link from "next/link";
import { pageMetadata } from "@/components/seo-landing";
import { SUPPORT_EMAIL } from "@/lib/env";

export const metadata = pageMetadata(
  "Contact MailDNSCheck",
  "Contact MailDNSCheck support by email at support@maildnscheck.com for help with domain checks, monitoring, DMARC reports, billing, or the Chrome extension.",
  "/contact",
);

const linkClass = "text-[var(--accent-2)] underline underline-offset-4";

export default function ContactPage() {
  return (
    <div className="container-dg py-14 max-w-3xl">
      <p className="text-sm text-[var(--accent)] font-semibold">Contact</p>
      <h1 className="text-4xl font-semibold mt-2">Contact MailDNSCheck</h1>
      <p className="muted mt-4 leading-relaxed">
        Email is the best way to reach us. MailDNSCheck is built by an independent developer, and we reply as soon as we can.
      </p>

      <div className="card p-6 mt-8">
        <div className="text-sm muted">Email support</div>
        <a href={`mailto:${SUPPORT_EMAIL}`} className="text-2xl font-semibold mt-1 inline-block text-[var(--accent)] break-all">{SUPPORT_EMAIL}</a>
        <p className="muted text-sm mt-3">Include the domain you are checking and, if relevant, a screenshot so we can help faster.</p>
        <a href={`mailto:${SUPPORT_EMAIL}`} className="btn btn-primary mt-5">Email support</a>
      </div>

      <h2 className="text-2xl font-semibold mt-10">What we can help with</h2>
      <ul className="muted mt-3 grid gap-2 list-disc pl-5 leading-relaxed">
        <li>Questions about a domain check result or a suggested DNS fix.</li>
        <li>Monitoring, alerts, and DMARC aggregate (RUA) reports.</li>
        <li>Billing, plan changes, and cancellation.</li>
        <li>The MailDNSCheck Chrome extension and the MSP REST API.</li>
      </ul>

      <p className="muted mt-8 text-sm">
        You may find an answer faster on the <Link prefetch={false} href="/support" className={linkClass}>support page</Link>, in the{" "}
        <Link prefetch={false} href="/guides" className={linkClass}>setup guides</Link>, or in the <Link prefetch={false} href="/errors" className={linkClass}>bounce fixes</Link>.
        Learn more <Link prefetch={false} href="/about" className={linkClass}>about MailDNSCheck</Link>.
      </p>
    </div>
  );
}
