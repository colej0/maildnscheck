import Link from "next/link";
import { SUPPORT_EMAIL } from "@/lib/env";

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--line)] mt-20">
      <div className="container-dg py-10 grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 text-sm">
        <div>
          <div className="font-semibold mb-2">MailDNSCheck</div>
          <p className="muted">24/7 DMARC, SPF, DKIM, blacklist, and SSL monitoring for teams that cannot afford silent bounces.</p>
          <a href={`mailto:${SUPPORT_EMAIL}`} className="muted mt-3 inline-block break-all">{SUPPORT_EMAIL}</a>
        </div>
        <div className="grid gap-2">
          <div className="font-semibold">Library</div>
          <Link prefetch={false} href="/guides" className="muted">Setup guides</Link>
          <Link prefetch={false} href="/errors" className="muted">Bounce fixes</Link>
          <Link prefetch={false} href="/compare" className="muted">Comparisons</Link>
          <Link prefetch={false} href="/pricing" className="muted">Pricing</Link>
        </div>
        <div className="grid gap-2">
          <div className="font-semibold">Guides</div>
          <Link prefetch={false} href="/guides/google-workspace-dmarc" className="muted">Google Workspace DMARC</Link>
          <Link prefetch={false} href="/guides/microsoft-365-dmarc" className="muted">Microsoft 365 DMARC</Link>
          <Link prefetch={false} href="/guides/shopify-email-dmarc" className="muted">Shopify email authentication</Link>
          <Link prefetch={false} href="/guides/fix-spf-permerror" className="muted">Fix SPF PermError</Link>
          <Link prefetch={false} href="/guides/dmarc-quarantine-to-reject" className="muted">DMARC none to reject</Link>
        </div>
        <div className="grid gap-2">
          <div className="font-semibold">Free tools</div>
          <Link prefetch={false} href="/spf-checker" className="muted">SPF record checker</Link>
          <Link prefetch={false} href="/dmarc-checker" className="muted">DMARC record checker</Link>
          <Link prefetch={false} href="/dkim-checker" className="muted">DKIM selector checker</Link>
          <Link prefetch={false} href="/blacklist-checker" className="muted">Blacklist checker</Link>
          <Link prefetch={false} href="/spf-generator" className="muted">SPF record generator</Link>
          <Link prefetch={false} href="/dmarc-generator" className="muted">DMARC record generator</Link>
        </div>
        <div className="grid gap-2">
          <div className="font-semibold">Compare</div>
          <Link prefetch={false} href="/for/agencies" className="muted">For agencies &amp; MSPs</Link>
          <Link prefetch={false} href="/vs/mxtoolbox" className="muted">vs MxToolbox</Link>
          <Link prefetch={false} href="/vs/easydmarc" className="muted">vs EasyDMARC</Link>
          <Link prefetch={false} href="/vs/dmarcian" className="muted">vs dmarcian</Link>
        </div>
        <div className="grid gap-2">
          <div className="font-semibold">Product</div>
          <Link prefetch={false} href="/signup" className="muted">Start free</Link>
          <Link prefetch={false} href="/login" className="muted">Log in</Link>
          <Link prefetch={false} href="/app" className="muted">Dashboard</Link>
          <a href="https://chromewebstore.google.com/detail/maildnscheck-%E2%80%94-instant-sp/aoaehopgmdmmcafgepphoickaommldok" target="_blank" rel="noopener noreferrer" className="muted">
            Add to Chrome
          </a>
        </div>
      </div>
      <div className="border-t border-[var(--line)]">
        <div className="container-dg py-5 flex flex-wrap items-center justify-between gap-3 text-sm muted">
          <span>&copy; {new Date().getFullYear()} MailDNSCheck</span>
          <nav className="flex flex-wrap gap-5" aria-label="Legal">
            <Link prefetch={false} href="/about">About</Link>
            <Link prefetch={false} href="/contact">Contact</Link>
            <Link prefetch={false} href="/support">Support</Link>
            <Link prefetch={false} href="/privacy">Privacy</Link>
            <Link prefetch={false} href="/terms">Terms</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
