import type { Metadata } from "next";
import { pageMetadata } from "@/components/seo-landing";
import Link from "next/link";
import { SUPPORT_EMAIL } from "@/lib/env";

export const metadata: Metadata = pageMetadata("Privacy Policy", "How MailDNSCheck handles data on maildnscheck.com and in the MailDNSCheck Chrome extension.", "/privacy");

const linkClass = "underline underline-offset-4";
const listClass = "muted mt-3 grid gap-2 list-disc pl-5";

export default function PrivacyPage() {
  return (
    <article className="container-dg py-14 max-w-3xl">
      <p className="text-sm text-[var(--accent)] font-semibold">Legal</p>
      <h1 className="text-4xl font-semibold mt-2">Privacy Policy</h1>
      <p className="muted mt-3 text-sm">Last updated: December 22, 2026</p>
      <p className="muted mt-4">
        This Privacy Policy explains how MailDNSCheck (&ldquo;MailDNSCheck&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) handles information when you use the
        website <a href="https://maildnscheck.com" className={linkClass}>maildnscheck.com</a> and the MailDNSCheck Chrome extension
        (&ldquo;MailDNSCheck &mdash; Instant SPF, DKIM &amp; DMARC Checker&rdquo;). We do not sell user data.
      </p>

      <section className="card p-5 mt-8">
        <h2 className="text-2xl font-semibold">Summary</h2>
        <ul className={listClass}>
          <li>The Chrome extension performs read-only DNS-over-HTTPS lookups for the active tab&apos;s domain and collects zero browsing history or personal data.</li>
          <li>The web app stores the email address you sign up with, the domains you choose to monitor, DNS check snapshots, DMARC aggregate (RUA) reports, and Stripe billing customer IDs.</li>
          <li>We do not sell, rent, or trade user data, and we do not use it for advertising.</li>
          <li>Questions or deletion requests: <a href={`mailto:${SUPPORT_EMAIL}`} className={linkClass}>{SUPPORT_EMAIL}</a>.</li>
        </ul>
      </section>

      <h2 className="text-2xl font-semibold mt-10">MailDNSCheck Chrome extension</h2>
      <p className="muted mt-3">
        When you click the extension icon, it reads the URL of the active tab (using the <span className="mono">activeTab</span> permission) only to
        determine that tab&apos;s domain. It then performs read-only DNS-over-HTTPS lookups for that domain&apos;s public email-authentication records
        (SPF, DKIM, DMARC, MX, MTA-STS, and BIMI) against public resolvers at Cloudflare (<span className="mono">cloudflare-dns.com</span>) and, as a
        fallback, Google (<span className="mono">dns.google</span>). Those resolvers process the queried DNS names under their own privacy policies.
      </p>
      <ul className={listClass}>
        <li>The extension collects zero browsing history and zero personal data.</li>
        <li>It does not read page content, cookies, or form inputs, and it does not store or sync your activity.</li>
        <li>It does not send data to MailDNSCheck servers or to any analytics or advertising service.</li>
        <li>Audit results are shown only in the extension popup and disappear when the popup closes.</li>
        <li>Links in the popup (such as &ldquo;monitor this domain&rdquo; or Privacy) open maildnscheck.com in a new tab only when you click them.</li>
      </ul>
      <p className="muted mt-3">
        The extension&apos;s use of information is limited to providing its single purpose of auditing a domain&apos;s email DNS records, in line with the
        Chrome Web Store User Data Policy, including the Limited Use requirements.
      </p>

      <h2 className="text-2xl font-semibold mt-10">Information the web app collects</h2>
      <ul className={listClass}>
        <li><span className="text-[var(--text)]">Account information:</span> your email address, used for magic-link sign-in and account notices, and, if you choose a password, a securely hashed password.</li>
        <li><span className="text-[var(--text)]">Monitored domains:</span> the domain names you add to your dashboard and optional alert settings (alert email address and webhook URLs).</li>
        <li><span className="text-[var(--text)]">DNS snapshots:</span> results of scheduled and on-demand checks of public DNS, blacklist, and SSL data for your monitored domains, kept as history.</li>
        <li><span className="text-[var(--text)]">DMARC RUA reports:</span> aggregate DMARC reports that mailbox providers send to your domain-specific reporting address, stored as summaries for your dashboard.</li>
        <li><span className="text-[var(--text)]">Billing information:</span> if you subscribe, Stripe processes your payment and we store your Stripe customer ID, subscription status, and plan. We never receive or store full card numbers.</li>
        <li><span className="text-[var(--text)]">Public checks:</span> domains entered into the free instant audit are looked up in public DNS. Check results may be shown on a public result page for that domain.</li>
        <li><span className="text-[var(--text)]">Technical data:</span> our hosting provider processes standard server logs (such as IP address, browser type, and requested URL) to operate and secure the service.</li>
      </ul>

      <h2 className="text-2xl font-semibold mt-10">How we use information</h2>
      <ul className={listClass}>
        <li>To sign you in and operate your account and dashboard.</li>
        <li>To monitor domains, detect DNS changes, and send alerts, digests, and DMARC report summaries you request.</li>
        <li>To process subscriptions and manage billing.</li>
        <li>To respond to support requests and keep the service secure and reliable.</li>
      </ul>
      <p className="muted mt-3">We do not sell user data or use it for third-party advertising.</p>

      <h2 className="text-2xl font-semibold mt-10">Cookies</h2>
      <p className="muted mt-3">
        The web app uses a single essential session cookie to keep you signed in. It is not used for advertising or cross-site tracking. The Chrome
        extension does not use cookies.
      </p>

      <h2 className="text-2xl font-semibold mt-10">Service providers</h2>
      <p className="muted mt-3">We share information only with providers that help us run MailDNSCheck, and only as needed for them to provide their service:</p>
      <ul className={listClass}>
        <li><span className="text-[var(--text)]">Stripe</span> for payment processing and subscription management.</li>
        <li><span className="text-[var(--text)]">Resend</span> for transactional email (magic links, alerts, digests) and receiving inbound DMARC reports.</li>
        <li><span className="text-[var(--text)]">Render</span> for application and database hosting.</li>
        <li>Public DNS-over-HTTPS resolvers for DNS lookups.</li>
      </ul>
      <p className="muted mt-3">We may also disclose information if required by law or to protect the rights, safety, and security of our users and the service.</p>

      <h2 className="text-2xl font-semibold mt-10">Data retention and deletion</h2>
      <p className="muted mt-3">
        We keep account data while your account is active. DNS snapshot history is retained according to your plan. You can remove monitored domains
        from your dashboard, which also removes their stored snapshots, alerts, and DMARC reports. To delete your account and associated data, email{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`} className={linkClass}>{SUPPORT_EMAIL}</a>.
      </p>

      <h2 className="text-2xl font-semibold mt-10">Security</h2>
      <p className="muted mt-3">
        We use HTTPS for all traffic, signed session tokens, hashed passwords and magic-link tokens, and access controls on stored data. No method of
        transmission or storage is completely secure, but we work to protect your information.
      </p>

      <h2 className="text-2xl font-semibold mt-10">Children</h2>
      <p className="muted mt-3">MailDNSCheck is not directed to children under 13, and we do not knowingly collect personal information from them.</p>

      <h2 className="text-2xl font-semibold mt-10">Your rights</h2>
      <p className="muted mt-3">
        Depending on where you live, you may have the right to access, correct, export, or delete your personal information. To make a request, contact{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`} className={linkClass}>{SUPPORT_EMAIL}</a>.
      </p>

      <h2 className="text-2xl font-semibold mt-10">Changes to this policy</h2>
      <p className="muted mt-3">We may update this policy from time to time. The &ldquo;Last updated&rdquo; date above shows the latest revision.</p>

      <h2 className="text-2xl font-semibold mt-10">Contact</h2>
      <p className="muted mt-3">
        MailDNSCheck, <a href="https://maildnscheck.com" className={linkClass}>maildnscheck.com</a>. Email{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`} className={linkClass}>{SUPPORT_EMAIL}</a> or visit our{" "}
        <Link prefetch={false} href="/support" className={linkClass}>Support page</Link>. See also our <Link prefetch={false} href="/terms" className={linkClass}>Terms of Service</Link>.
      </p>
    </article>
  );
}
