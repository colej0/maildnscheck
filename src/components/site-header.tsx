import Link from "next/link";
import { HeaderAccount } from "@/components/header-account";
import { MainNav } from "@/components/main-nav";

export function SiteHeader() {
  return (
    <header className="site-header border-b border-[var(--line)] bg-[#08111c]/90 backdrop-blur sticky top-0 z-20">
      <div className="site-header-inner container-dg flex items-center justify-between py-4 gap-4">
        <Link prefetch={false} href="/" className="site-logo flex items-center gap-2 font-semibold tracking-tight">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-[#062016] font-bold">M</span>
          MailDNSCheck
        </Link>
        <MainNav />
        <div className="site-header-actions flex items-center gap-2">
          <a
            href="https://chromewebstore.google.com/detail/maildnscheck-%E2%80%94-instant-sp/aoaehopgmdmmcafgepphoickaommldok"
            target="_blank"
            rel="noopener noreferrer"
            className="header-chrome btn btn-ghost text-sm hidden sm:inline-flex"
          >
            Add to Chrome
          </a>
          <HeaderAccount />
        </div>
      </div>
    </header>
  );
}
