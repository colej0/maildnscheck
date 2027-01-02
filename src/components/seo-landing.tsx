import Link from "next/link";
import { DMARC_TOOLS_UPDATED_ISO, guideDateLabel } from "@/lib/site-dates";
import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/structured-data";
import { socialImage } from "@/lib/social";
import { DomainGrader } from "@/components/domain-grader";

export type Faq = { q: string; a: string };

function shortenDescription(description: string): string {
  if (description.length <= 160) return description;
  const sentences = description.match(/[^.!?]+(?:[.!?]+|$)\s*/g) ?? [description];
  let result = "";
  for (const sentence of sentences) {
    if ((result + sentence).trim().length > 160) break;
    result += sentence;
  }
  if (result.trim().length >= 60) return result.trim();
  const cut = description.slice(0, 159);
  const boundary = cut.lastIndexOf(" ");
  return cut.slice(0, boundary > 0 ? boundary : 159).replace(/[\s,;:—–-]+$/, "") + ".";
}

const SHORT_TITLES: Record<string, string> = {
  "/guides/google-workspace-dmarc": "Google Workspace SPF, DKIM & DMARC Setup",
  "/guides/microsoft-365-dmarc": "Microsoft 365 SPF, DKIM & DMARC Setup",
  "/guides/shopify-email-dmarc": "Shopify SPF, DKIM & DMARC Setup",
  "/guides/fix-spf-permerror": "Fix SPF PermError and DNS Lookup Limits",
  "/guides/dmarc-quarantine-to-reject": "Move DMARC to Quarantine and Reject",
  "/for/agencies": "Email DNS Monitoring for Agencies and MSPs",
  "/errors/550-5-7-26-gmail-unauthenticated": "Fix Gmail 550 5.7.26 Unauthenticated Email",
  "/errors/550-5-7-515-outlook-dmarc-required": "Fix Outlook 550 5.7.515 DMARC Required",
  "/guides/dmarc-spf-dkim-convertkit": "Kit (ConvertKit) SPF, DKIM & DMARC Guide",
  "/guides/dmarc-spf-dkim-campaign-monitor": "Campaign Monitor SPF, DKIM & DMARC Guide",
  "/guides/dmarc-spf-dkim-constant-contact": "Constant Contact SPF, DKIM & DMARC Guide",
  "/errors/ptr-record-missing": "Fix Missing Reverse DNS PTR Record",
  "/errors/dmarc-rua-not-received": "Fix Missing DMARC Aggregate Reports",
};

export function pageMetadata(
  title: string,
  description: string,
  path: string,
  options: { index?: boolean } = {},
): Metadata {
  const url = absoluteUrl(path);
  const displayTitle = SHORT_TITLES[path] ?? title;
  const branded = displayTitle + " · MailDNSCheck";
  const useBrandSuffix = !/\bMailDNSCheck\b/i.test(displayTitle) && branded.length <= 60;
  const fullTitle = useBrandSuffix ? branded : displayTitle;
  const metaDescription = shortenDescription(description);
  const image = socialImage();
  return {
    title: useBrandSuffix ? displayTitle : { absolute: displayTitle },
    description: metaDescription,
    alternates: { canonical: url },
    openGraph: { title: fullTitle, description: metaDescription, url, type: "website", siteName: "MailDNSCheck", images: [image] },
    twitter: { card: "summary_large_image", title: fullTitle, description: metaDescription, images: [image] },
    ...(options.index === false ? { robots: { index: false, follow: true } } : {}),
  };
}

export function faqJsonLd(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };
}

export function FaqSection({ faqs }: { faqs: Faq[] }) {
  return (
    <section className="mt-12 max-w-3xl">
      <h2 className="text-2xl font-semibold">Frequently asked questions</h2>
      <div className="grid gap-3 mt-4">
        {faqs.map((faq) => (
          <div key={faq.q} className="card p-4">
            <h3 className="font-medium">{faq.q}</h3>
            <p className="muted text-sm mt-2">{faq.a}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function MonitorCta({ heading, body }: { heading: string; body: string }) {
  return (
    <section className="card p-6 mt-12 max-w-3xl">
      <h2 className="text-xl font-semibold">{heading}</h2>
      <p className="muted mt-2">{body}</p>
      <div className="flex flex-wrap gap-3 mt-4">
        <Link prefetch={false} href="/signup" className="btn btn-primary">Start monitoring free</Link>
        <Link prefetch={false} href="/pricing" className="btn btn-ghost">See pricing</Link>
      </div>
      <p className="muted text-xs mt-3">One monitored domain is free after signup. No credit card required for the free plan.</p>
    </section>
  );
}

export function RelatedLinks({ links }: { links: Array<[string, string]> }) {
  return (
    <section className="mt-12 max-w-3xl">
      <h2 className="text-lg font-semibold">Related free tools</h2>
      <div className="flex flex-wrap gap-2 mt-3 text-sm">
        {links.map(([href, label]) => (
          <Link prefetch={false} key={href} href={href} className="btn btn-ghost text-sm">{label}</Link>
        ))}
      </div>
    </section>
  );
}

export const TOOL_LINKS: Array<[string, string]> = [
  ["/spf-checker", "SPF checker"],
  ["/dmarc-checker", "DMARC checker"],
  ["/dkim-checker", "DKIM checker"],
  ["/blacklist-checker", "Blacklist checker"],
  ["/spf-generator", "SPF generator"],
  ["/dmarc-generator", "DMARC generator"],
];

export function ToolLanding({
  eyebrow,
  h1,
  intro,
  path,
  showSelector = false,
  cta = "Check now",
  children,
  faqs,
  monitorHeading,
  monitorBody,
}: {
  eyebrow: string;
  h1: string;
  intro: string;
  path: string;
  showSelector?: boolean;
  cta?: string;
  children: React.ReactNode;
  faqs: Faq[];
  monitorHeading: string;
  monitorBody: string;
}) {
  return (
    <article className="container-dg py-14">
      <p className="text-[var(--accent)] text-sm font-semibold tracking-wide uppercase">{eyebrow}</p>
      <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mt-3 max-w-3xl">{h1}</h1>
      {path === "/dmarc-checker" ? <p className="muted text-sm mt-3"><time dateTime={DMARC_TOOLS_UPDATED_ISO}>Updated {guideDateLabel(DMARC_TOOLS_UPDATED_ISO)}</time></p> : null}
      <p className="muted text-lg mt-4 max-w-2xl">{intro}</p>
      <div className="mt-8 max-w-2xl">
        <DomainGrader showSelector={showSelector} cta={cta} toolPath={path} />
      </div>
      <p className="muted text-sm mt-3">Free, no login required. Results open on a live report page.</p>
      <div className="mt-12 max-w-3xl grid gap-8">{children}</div>
      <MonitorCta heading={monitorHeading} body={monitorBody} />
      <FaqSection faqs={faqs} />
      <RelatedLinks links={TOOL_LINKS.filter(([href]) => href !== path)} />
    </article>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-2xl font-semibold">{title}</h2>
      <div className="muted mt-3 grid gap-3 leading-relaxed">{children}</div>
    </section>
  );
}
