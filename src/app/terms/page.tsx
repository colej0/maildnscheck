import type { Metadata } from "next";
import { pageMetadata } from "@/components/seo-landing";
import Link from "next/link";
import { SUPPORT_EMAIL } from "@/lib/env";

export const metadata: Metadata = pageMetadata("Terms of Service", "Terms of Service for MailDNSCheck (maildnscheck.com) and the MailDNSCheck Chrome extension.", "/terms");

const linkClass = "underline underline-offset-4";
const listClass = "muted mt-3 grid gap-2 list-disc pl-5";

export default function TermsPage() {
  return (
    <article className="container-dg py-14 max-w-3xl">
      <p className="text-sm text-[var(--accent)] font-semibold">Legal</p>
      <h1 className="text-4xl font-semibold mt-2">Terms of Service</h1>
      <p className="muted mt-3 text-sm">Last updated: December 22, 2026</p>
      <p className="muted mt-4">
        These Terms of Service (&ldquo;Terms&rdquo;) govern your use of <a href="https://maildnscheck.com" className={linkClass}>maildnscheck.com</a> and
        the MailDNSCheck Chrome extension (together, the &ldquo;Service&rdquo;) operated by MailDNSCheck (&ldquo;we&rdquo;, &ldquo;us&rdquo;). By using the
        Service, you agree to these Terms. If you do not agree, do not use the Service.
      </p>

      <h2 className="text-2xl font-semibold mt-10">The Service</h2>
      <p className="muted mt-3">
        MailDNSCheck inspects public DNS records to grade and monitor email authentication and deliverability settings, including SPF, DKIM, DMARC,
        MX, MTA-STS, BIMI, blacklists, and SSL certificates, and can receive and summarize DMARC aggregate (RUA) reports for domains you monitor.
      </p>

      <h2 className="text-2xl font-semibold mt-10">Free instant audits and free accounts</h2>
      <p className="muted mt-3">
        Free instant audits, public checker tools, and the Chrome extension are available without payment. A free account can monitor one domain with
        daily checks and email alerts. We may apply reasonable rate limits to protect the Service.
      </p>

      <h2 className="text-2xl font-semibold mt-10">Paid plans and billing</h2>
      <ul className={listClass}>
        <li>Paid plans are Starter ($29/month), Agency ($79/month), and MSP ($149/month), with discounted annual billing available. Current pricing and features are listed on the <Link prefetch={false} href="/pricing" className={linkClass}>Pricing page</Link>.</li>
        <li>Subscriptions are billed in advance through Stripe, our payment processor, on a monthly or annual basis and renew automatically until cancelled.</li>
        <li>You can cancel anytime from the Stripe customer portal in your dashboard settings or by emailing <a href={`mailto:${SUPPORT_EMAIL}`} className={linkClass}>{SUPPORT_EMAIL}</a>. Cancellation stops future renewals, and your paid features remain available until the end of the current billing period.</li>
        <li>We may change plan prices or features with reasonable notice; changes apply from your next billing period.</li>
      </ul>

      <h2 className="text-2xl font-semibold mt-10">Accounts</h2>
      <p className="muted mt-3">
        You are responsible for keeping access to your email account and sign-in links secure and for activity under your account. Provide accurate
        information and tell us promptly if you suspect unauthorized use.
      </p>

      <h2 className="text-2xl font-semibold mt-10">Acceptable use</h2>
      <p className="muted mt-3">You agree not to:</p>
      <ul className={listClass}>
        <li>Use the Service for unlawful, fraudulent, or abusive purposes, including sending spam or phishing.</li>
        <li>Attempt to gain unauthorized access to the Service, other users&apos; accounts, or our systems.</li>
        <li>Overload, disrupt, or interfere with the Service, including automated scraping beyond reasonable use or bypassing rate limits.</li>
        <li>Resell or misrepresent the Service except as permitted by agency or white-label features on your plan.</li>
        <li>Configure alert webhooks or share links in a way that harms others or violates third-party terms.</li>
      </ul>
      <p className="muted mt-3">We may suspend or terminate access for violations of these Terms.</p>

      <h2 className="text-2xl font-semibold mt-10">Third-party services and DNS data</h2>
      <p className="muted mt-3">
        The Service relies on public DNS, third-party DNS resolvers, blacklist providers, certificate authorities, mailbox providers that send DMARC
        reports, and payment and email providers. Their data and availability are outside our control. Your use of Stripe is also subject to
        Stripe&apos;s terms.
      </p>

      <h2 className="text-2xl font-semibold mt-10">No warranty</h2>
      <p className="muted mt-3">
        The Service is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo; without warranties of any kind, express or implied, including
        merchantability, fitness for a particular purpose, and non-infringement. MailDNSCheck reports on DNS configuration and provides
        recommendations; we make no warranty or guarantee about third-party DNS accuracy, email deliverability, inbox placement, blacklist status,
        or any other outcome. You are responsible for changes you make to your DNS records and email systems.
      </p>

      <h2 className="text-2xl font-semibold mt-10">Limitation of liability</h2>
      <p className="muted mt-3">
        To the fullest extent permitted by law, MailDNSCheck will not be liable for any indirect, incidental, special, consequential, or punitive
        damages, or for lost profits, revenue, data, or goodwill, arising from your use of the Service. Our total liability for any claim relating to
        the Service will not exceed the greater of the amount you paid us for the Service in the twelve months before the claim or USD 50.
      </p>

      <h2 className="text-2xl font-semibold mt-10">Intellectual property</h2>
      <p className="muted mt-3">
        The Service, including its software, design, and content, is owned by MailDNSCheck or its licensors. You keep ownership of your data. You may
        use reports generated for domains you manage for your own business purposes.
      </p>

      <h2 className="text-2xl font-semibold mt-10">Termination</h2>
      <p className="muted mt-3">
        You may stop using the Service at any time. We may suspend or discontinue the Service or your access if you breach these Terms or if we stop
        offering the Service.
      </p>

      <h2 className="text-2xl font-semibold mt-10">Changes to these Terms</h2>
      <p className="muted mt-3">
        We may update these Terms from time to time. Continued use of the Service after changes take effect means you accept the updated Terms. The
        &ldquo;Last updated&rdquo; date above shows the latest revision.
      </p>

      <h2 className="text-2xl font-semibold mt-10">Contact</h2>
      <p className="muted mt-3">
        Questions about these Terms: <a href={`mailto:${SUPPORT_EMAIL}`} className={linkClass}>{SUPPORT_EMAIL}</a>. See also our{" "}
        <Link prefetch={false} href="/privacy" className={linkClass}>Privacy Policy</Link> and <Link prefetch={false} href="/support" className={linkClass}>Support page</Link>.
      </p>
    </article>
  );
}
