import { COMPETITOR_PRICES_CHECKED, COMPETITOR_SOURCES } from "@/lib/competitor-sources";
import { MonitorCta, pageMetadata } from "@/components/seo-landing";
import { notFound } from "next/navigation";
import { DomainGrader } from "@/components/domain-grader";
import { COMPARES, getCompare } from "@/lib/seo";
import { COMPARE_CHECKED, VERIFIED_COMPARISONS } from "@/content/verified-comparisons";

export function generateStaticParams() {
  return COMPARES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getCompare(slug);
  if (!page) return {};
  return pageMetadata(page.title, page.description, `/compare/${page.slug}`);
}

export default async function ComparePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getCompare(slug);
  if (!page) notFound();
  return (
    <article className="container-dg py-14">
      <h1 className="text-4xl font-semibold">{page.title}</h1>
      <p className="muted mt-4 max-w-3xl">{page.summary}</p>
      <div className="mt-6 max-w-2xl"><DomainGrader cta="Grade a domain free" /></div>
      <div tabIndex={0} role="region" aria-label={"MailDNSCheck and " + page.competitor + " comparison"} className="card overflow-x-auto mt-10">
        <table className="w-full text-sm">
          <thead className="bg-[#0b1626] text-left">
            <tr>
              <th className="p-3">Feature</th>
              <th className="p-3">MailDNSCheck</th>
              <th className="p-3">{page.competitor}</th>
            </tr>
          </thead>
          <tbody>
            {page.rows.map((row) => (
              <tr key={row.label} className="border-t border-[var(--line)]">
                <td className="p-3">{row.label}</td>
                <td className="p-3">{row.us}</td>
                <td className="p-3 muted">
                  {row.them}
                  {row.source ? (
                    <>
                      {" "}
                      <a href={row.source} rel="nofollow noopener" target="_blank" className="underline whitespace-nowrap" aria-label={"Source for " + page.competitor + ": " + row.label}>Source</a>
                    </>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {VERIFIED_COMPARISONS[page.slug] ? (
        <p className="muted text-xs mt-3">
          {page.competitor} information as of {COMPARE_CHECKED}.{" "}
          {VERIFIED_COMPARISONS[page.slug].pricingVerified ? "Pricing source: " : "Pricing page checked: "}
          <a href={VERIFIED_COMPARISONS[page.slug].source} rel="nofollow noopener" target="_blank" className="underline break-all">
            {VERIFIED_COMPARISONS[page.slug].source.replace(/^https:\/\//, "")}
          </a>
          . Plans change, so confirm current details with {page.competitor}. {page.competitor} is a trademark of its owner; MailDNSCheck is not affiliated with it.
        </p>
      ) : (
      <p className="muted text-xs mt-3">
        {COMPETITOR_SOURCES[page.slug] ? (
          <>
            {page.competitor} pricing is from its public pricing page ({" "}
            <a href={COMPETITOR_SOURCES[page.slug]} rel="nofollow noopener" target="_blank" className="underline">
              {COMPETITOR_SOURCES[page.slug].replace(/^https:\/\//, "")}
            </a>
            ), as of {COMPETITOR_PRICES_CHECKED}. Plans change, so confirm current details with {page.competitor}.
          </>
        ) : (
          <>{page.competitor} pricing was not verified against a public pricing page as of {COMPETITOR_PRICES_CHECKED}; check {page.competitor}&apos;s site for current details.</>
        )}{" "}
        {page.competitor} is a trademark of its owner; MailDNSCheck is not affiliated with it.
      </p>
      )}
      <div className="grid gap-3 mt-8 max-w-3xl">
        {page.faqs.map((faq) => (
          <div key={faq.q} className="card p-4">
            <div className="font-medium">{faq.q}</div>
            <p className="muted text-sm mt-2">{faq.a}</p>
          </div>
        ))}
      </div>
      <MonitorCta
        heading="Monitor your first domain free"
        body="Start with one monitored domain at no cost. Upgrade only when you need more domains or DMARC report summaries."
      />
    </article>
  );
}
