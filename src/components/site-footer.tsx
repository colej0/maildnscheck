import Link from "next/link";
import { SUPPORT_EMAIL } from "@/lib/env";

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--line)] mt-20">
      <div className="container-dg py-10 grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-8 text-sm">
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
          <div className="font-semibold">Guides</div>
          <Link href="/guides/google-workspace-dmarc" className="muted">Google Workspace DMARC</Link>
          <Link href="/guides/microsoft-365-dmarc" className="muted">Microsoft 365 DMARC</Link>
          <Link href="/guides/shopify-email-dmarc" className="muted">Shopify email authentication</Link>
          <Link href="/guides/fix-spf-permerror" className="muted">Fix SPF PermError</Link>
          <Link href="/guides/dmarc-quarantine-to-reject" className="muted">DMARC none to reject</Link>
        </div>
        <div className="grid gap-2">
          <div className="font-semibold">Free tools</div>
          <Link href="/spf-checker" className="muted">SPF record checker</Link>
          <Link href="/dmarc-checker" className="muted">DMARC record checker</Link>
          <Link href="/dkim-checker" className="muted">DKIM selector checker</Link>
          <Link href="/blacklist-checker" className="muted">Blacklist checker</Link>
          <Link href="/spf-generator" className="muted">SPF record generator</Link>
          <Link href="/dmarc-generator" className="muted">DMARC record generator</Link>
        </div>
        <div className="grid gap-2">
          <div className="font-semibold">Compare</div>
          <Link href="/for/agencies" className="muted">For agencies &amp; MSPs</Link>
          <Link href="/vs/mxtoolbox" className="muted">vs MxToolbox</Link>
          <Link href="/vs/easydmarc" className="muted">vs EasyDMARC</Link>
          <Link href="/vs/dmarcian" className="muted">vs dmarcian</Link>
        </div>
        <div className="grid gap-2">
          <div className="font-semibold">Product</div>
          <Link href="/signup" className="muted">Start free</Link>
          <Link href="/login" className="muted">Log in</Link>
          <Link href="/app" className="muted">Dashboard</Link>
          <a href="https://chromewebstore.google.com/detail/maildnscheck-%E2%80%94-instant-sp/aoaehopgmdmmcafgepphoickaommldok" target="_blank" rel="noopener noreferrer" className="muted">
            Add to Chrome
          </a>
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
