import Link from "next/link";
import { pageMetadata } from "@/components/seo-landing";
import { SUPPORT_EMAIL } from "@/lib/env";

export const metadata = pageMetadata(
  "About MailDNSCheck",
  "About MailDNSCheck: who builds it, what the free SPF, DKIM, DMARC, blacklist, and SSL checks look at, and how scheduled monitoring and alerts work.",
  "/about",
);

const linkClass = "text-[var(--accent-2)] underline underline-offset-4";

export default function AboutPage() {
  return (
    <div className="container-dg py-14 max-w-3xl">
      <p className="text-sm text-[var(--accent)] font-semibold">About</p>
      <h1 className="text-4xl font-semibold mt-2">About MailDNSCheck</h1>
      <p className="muted mt-4 leading-relaxed">
        MailDNSCheck is a free email deliverability grader and a multi-domain monitor for DMARC, SPF, DKIM, blacklist, and SSL status.
        It is built and run by an independent developer.
      </p>

      <h2 className="text-2xl font-semibold mt-10">What the checks do</h2>
      <ul className="muted mt-3 grid gap-2 list-disc pl-5 leading-relaxed">
        <li>Look up a domain&apos;s SPF record, validate its syntax, flag multiple SPF records, and count DNS lookups recursively against the RFC 7208 limit of 10.</li>
        <li>Read the DMARC record at _dmarc and report the policy, subdomain and non-existent subdomain policies, test mode, alignment mode, and reporting addresses under RFC 9989.</li>
        <li>Probe common DKIM selectors, plus a custom selector you provide, and flag missing or revoked keys.</li>
        <li>Check the domain&apos;s mail server IPs against DNS blacklists such as Spamhaus ZEN, SpamCop, Barracuda, and SORBS.</li>
        <li>Check MX, MTA-STS, BIMI, and TLS certificate expiry, then turn problems into copy-paste DNS fixes.</li>
      </ul>
      <p className="muted mt-3 leading-relaxed">
        Checks read public DNS records and connect to public mail servers. Results describe what is published and reachable at the time of the check.
      </p>

      <h2 className="text-2xl font-semibold mt-10">Monitoring</h2>
      <p className="muted mt-3 leading-relaxed">
        With a free account you can monitor one domain with daily checks and email alerts. Paid plans add more domains, more frequent checks,
        DMARC aggregate (RUA) report summaries, and white-label reports for agencies and MSPs. See <Link prefetch={false} href="/pricing" className={linkClass}>pricing</Link> for plan details.
      </p>

      <h2 className="text-2xl font-semibold mt-10">Contact</h2>
      <p className="muted mt-3 leading-relaxed">
        Questions, bug reports, and feedback are welcome at{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`} className={linkClass}>{SUPPORT_EMAIL}</a>. See the <Link prefetch={false} href="/contact" className={linkClass}>contact page</Link> or{" "}
        <Link prefetch={false} href="/support" className={linkClass}>support</Link> for common questions.
      </p>
    </div>
  );
}
