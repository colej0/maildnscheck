import Link from "next/link";
import { readSession } from "@/lib/auth";

export async function SiteHeader() {
  const session = await readSession();
  return (
    <header className="border-b border-[var(--line)] bg-[#08111c]/90 backdrop-blur sticky top-0 z-20">
      <div className="container-dg flex items-center justify-between py-4 gap-4">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-[#062016] font-bold">M</span>
          MailDNSCheck
        </Link>
        <nav className="hidden md:flex items-center gap-5 text-sm muted">
          <Link href="/tools/dmarc-checker">DMARC</Link>
          <Link href="/tools/spf-checker">SPF</Link>
          <Link href="/tools/dkim-checker">DKIM</Link>
          <Link href="/tools/blacklist-checker">Blacklist</Link>
          <Link href="/guides">Guides</Link>
          <Link href="/pricing">Pricing</Link>
        </nav>
        <div className="flex items-center gap-2">
          <a
            href="https://chromewebstore.google.com/detail/maildnscheck-%E2%80%94-instant-sp/aoaehopgmdmmcafgepphoickaommldok"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost text-sm hidden sm:inline-flex"
          >
            Add to Chrome
          </a>
          {session ? (
            <Link href="/app" className="btn btn-primary text-sm">Dashboard</Link>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost text-sm">Log in</Link>
              <Link href="/signup" className="btn btn-primary text-sm">Monitor free</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
