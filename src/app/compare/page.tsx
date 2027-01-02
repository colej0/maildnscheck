import { pageMetadata } from "@/components/seo-landing";
import Link from "next/link";
import { COMPARES } from "@/lib/seo";
import { compareHref } from "@/lib/seo-redirects";

export const metadata = pageMetadata(
  "MailDNSCheck comparisons",
  "Compare MailDNSCheck with EasyDMARC, MxToolbox, dmarcian, and other DMARC tools on pricing, domain limits, and monitoring.",
  "/compare",
);

export default function CompareIndex() {
  return (
    <div className="container-dg py-14">
      <h1 className="text-4xl font-semibold">Compare MailDNSCheck</h1>
      <p className="muted mt-3">Compare pricing and features. Competitor sources and verification dates are listed on each comparison page.</p>
      <div className="grid md:grid-cols-2 gap-3 mt-8">
        {COMPARES.map((page) => (
          <Link prefetch={false} key={page.slug} href={compareHref(page.slug)} className="card p-4">
            <div className="font-medium">{page.title}</div>
            <div className="text-sm muted mt-1">{page.competitorPrice} · {page.competitorLimit}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
