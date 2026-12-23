import Link from "next/link";
import { SUPPORT_EMAIL } from "@/lib/env";

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--line)] mt-20">
      <div className="container-dg py-10 grid md:grid-cols-4 gap-8 text-sm">
        <div>
          <div className="font-semibold mb-2">MailDNSCheck</div>
          <p className="muted">24/7 DMARC, SPF, DKIM, blacklist, and SSL monitoring for teams that cannot afford silent bounces.</p>
          <a href={`mailto:${SUPPORT_EMAIL}`} className="muted mt-3 inline-block">{SUPPORT_EMAIL}</a>
        </div>
        <div className="grid gap-2">
          <div className="font-semibold">Tools</div>
          <Link href="/tools/dmarc-checker" className="muted">DMARC checker</Link>
          <Link href="/tools/spf-checker" className="muted">SPF checker</Link>
          <Link href="/tools/dkim-checker" className="muted">DKIM checker</Link>
          <Link href="/tools/blacklist-checker" className="muted">Blacklist checker</Link>
        </div>
        <div className="grid gap-2">
          <div className="font-semibold">Library</div>
          <Link href="/guides" className="muted">Setup guides</Link>
          <Link href="/errors" className="muted">Bounce fixes</Link>
          <Link href="/compare" className="muted">Comparisons</Link>
          <Link href="/pricing" className="muted">Pricing</Link>
        </div>
        <div className="grid gap-2">
          <div className="font-semibold">Product</div>
          <Link href="/signup" className="muted">Start free</Link>
          <Link href="/login" className="muted">Log in</Link>
          <Link href="/app" className="muted">Dashboard</Link>
        </div>
      </div>
      <div className="border-t border-[var(--line)]">
        <div className="container-dg py-5 flex flex-wrap items-center justify-between gap-3 text-sm muted">
          <span>&copy; {new Date().getFullYear()} MailDNSCheck</span>
          <nav className="flex flex-wrap gap-5" aria-label="Legal">
            <Link href="/support">Support</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
