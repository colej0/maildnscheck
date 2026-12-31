import { pageMetadata } from "@/components/seo-landing";
import Link from "next/link";
import { COMPARES } from "@/lib/seo";
import { compareHref } from "@/lib/seo-redirects";

export const metadata = pageMetadata(
  "MailDNSCheck comparisons",
  "Compare MailDNSCheck with EasyDMARC, MxToolbox, dmarcian, PowerDMARC, and other DMARC and email deliverability tools on pricing, domain limits, and monitoring features.",
  "/compare",
);

export default function CompareIndex() {
  return (
    <div className="container-dg py-14">
      <h1 className="text-4xl font-semibold">Compare MailDNSCheck</h1>
      <p className="muted mt-3">Flat-rate multi-domain monitoring versus per-domain incumbents.</p>
      <div className="grid md:grid-cols-2 gap-3 mt-8">
        {COMPARES.map((page) => (
          <Link key={page.slug} href={compareHref(page.slug)} className="card p-4">
            <div className="font-medium">{page.title}</div>
            <div className="text-sm muted mt-1">{page.competitorPrice} · {page.competitorLimit}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
