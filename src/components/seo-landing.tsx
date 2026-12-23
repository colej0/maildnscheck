import Link from "next/link";
import type { Metadata } from "next";
import { DomainGrader } from "@/components/domain-grader";
import { JsonLd } from "@/components/json-ld";

export type Faq = { q: string; a: string };

export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: "website" },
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
      <JsonLd data={faqJsonLd(faqs)} />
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
        <Link href="/signup" className="btn btn-primary">Start monitoring free</Link>
        <Link href="/pricing" className="btn btn-ghost">See pricing</Link>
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
          <Link key={href} href={href} className="btn btn-ghost text-sm">{label}</Link>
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
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: h1,
          url: path,
          applicationCategory: "UtilitiesApplication",
          operatingSystem: "Any",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
      <p className="text-[var(--accent)] text-sm font-semibold tracking-wide uppercase">{eyebrow}</p>
      <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mt-3 max-w-3xl">{h1}</h1>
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
