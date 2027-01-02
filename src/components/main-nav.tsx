"use client";

import Link from "next/link";
import { useState } from "react";

const links: Array<[string, string]> = [
  ["/dmarc-checker", "DMARC"],
  ["/spf-checker", "SPF"],
  ["/dkim-checker", "DKIM"],
  ["/blacklist-checker", "Blacklist"],
  ["/guides", "Guides"],
  ["/pricing", "Pricing"],
];

export function MainNav() {
  const [intent, setIntent] = useState<string | null>(null);
  return (
    <nav aria-label="Main navigation" className="hidden md:flex items-center gap-5 text-sm muted">
      {links.map(([href, label]) => (
        <Link
          key={href}
          href={href}
          prefetch={intent === href ? null : false}
          onMouseEnter={() => setIntent(href)}
          onFocus={() => setIntent(href)}
          onTouchStart={() => setIntent(href)}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
