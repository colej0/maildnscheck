import { pageMetadata } from "@/components/seo-landing";
import Link from "next/link";
import { GUIDES } from "@/lib/seo";
import { guideHref } from "@/lib/seo-redirects";

export const metadata = pageMetadata(
  "DMARC, SPF & DKIM setup guides",
  "Step-by-step SPF, DKIM, and DMARC setup guides for Google Workspace, Microsoft 365, Shopify, Klaviyo, SendGrid, Mailchimp, and other mailbox providers and ESPs.",
  "/guides",
);

export default function GuidesIndex() {
  return (
    <div className="container-dg py-14">
      <h1 className="text-4xl font-semibold">Platform setup guides</h1>
      <p className="muted mt-3">Copy-paste authentication setup for the mailbox providers and ESPs that actually send your mail.</p>
      <div className="grid md:grid-cols-2 gap-3 mt-8">
        {GUIDES.map((guide) => (
          <Link prefetch={false} key={guide.slug} href={guideHref(guide.slug)} className="card p-4">
            <div className="font-medium">{guide.platform}</div>
            <div className="text-sm muted mt-1">{guide.title}</div>
          </Link>
        ))}
      </div>
      <h2 className="text-2xl font-semibold mt-12">DNS fix guides</h2>
      <div className="grid md:grid-cols-2 gap-3 mt-4">
        {[
          ["/guides/google-workspace-dmarc", "Google Workspace", "How to Set Up SPF, DKIM & DMARC for Google Workspace"],
          ["/guides/microsoft-365-dmarc", "Microsoft 365", "How to Set Up SPF, DKIM & DMARC for Microsoft 365"],
          ["/guides/shopify-email-dmarc", "Shopify", "How to Fix Shopify Email Authentication (SPF, DKIM & DMARC)"],
          ["/guides/fix-spf-permerror", "SPF troubleshooting", "How to Fix SPF PermError (Too Many DNS Lookups)"],
          ["/guides/dmarc-quarantine-to-reject", "DMARC enforcement", "How to Safely Move DMARC from p=none to p=quarantine and p=reject"],
        ].map(([href, platform, title]) => (
          <Link prefetch={false} key={href} href={href} className="card p-4">
            <div className="font-medium">{platform}</div>
            <div className="text-sm muted mt-1">{title}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
