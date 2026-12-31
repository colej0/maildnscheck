import { pageMetadata } from "@/components/seo-landing";
import Link from "next/link";
import { ERRORS } from "@/lib/seo";

export const metadata = pageMetadata(
  "SMTP bounce and authentication error fixes",
  "Fixes for common SMTP bounces and authentication errors, including Gmail 550 5.7.26, Outlook 550 5.7.515, SPF permerror, DKIM failures, and DMARC alignment problems.",
  "/errors",
);

export default function ErrorsIndex() {
  return (
    <div className="container-dg py-14">
      <h1 className="text-4xl font-semibold">Bounce and authentication fixes</h1>
      <p className="muted mt-3">SMTP codes and DMARC failures that usually mean revenue is already leaking.</p>
      <div className="grid md:grid-cols-2 gap-3 mt-8">
        {ERRORS.map((page) => (
          <Link key={page.slug} href={`/errors/${page.slug}`} className="card p-4">
            <div className="font-medium">{page.code}</div>
            <div className="text-sm muted mt-1">{page.title}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
