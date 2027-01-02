import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you requested could not be found on MailDNSCheck.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="container-dg py-20 max-w-3xl">
      <p className="text-sm text-[var(--accent)] font-semibold">404</p>
      <h1 className="text-4xl font-semibold mt-2">Page not found</h1>
      <p className="muted mt-4 leading-relaxed">
        The page you requested doesn&apos;t exist or has moved. You can run a free domain check or use one of the links below.
      </p>
      <div className="flex flex-wrap gap-3 mt-6">
        <Link prefetch={false} href="/" className="btn btn-primary">Run a free domain check</Link>
        <Link prefetch={false} href="/guides" className="btn btn-ghost">Setup guides</Link>
        <Link prefetch={false} href="/pricing" className="btn btn-ghost">Pricing</Link>
        <Link prefetch={false} href="/support" className="btn btn-ghost">Support</Link>
      </div>
      <h2 className="text-lg font-semibold mt-12">Free checkers</h2>
      <ul className="mt-3 flex flex-wrap gap-2 text-sm">
        {[
          ["/spf-checker", "SPF checker"],
          ["/dmarc-checker", "DMARC checker"],
          ["/dkim-checker", "DKIM checker"],
          ["/blacklist-checker", "Blacklist checker"],
        ].map(([href, label]) => (
          <li key={href}><Link prefetch={false} href={href} className="btn btn-ghost text-sm">{label}</Link></li>
        ))}
      </ul>
    </div>
  );
}
