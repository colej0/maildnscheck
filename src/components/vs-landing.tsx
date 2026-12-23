import Link from "next/link";
import { DomainGrader } from "@/components/domain-grader";
import { JsonLd } from "@/components/json-ld";
import { FaqSection, MonitorCta, type Faq } from "@/components/seo-landing";

export type VsPage = {
  path: string;
  competitor: string;
  h1: string;
  summary: string;
  sourceUrl: string;
  sourceNote: string;
  rows: Array<[string, string, string]>;
  bestForThem: string;
  bestForUs: string;
  faqs: Faq[];
};

export const US_PRICING = "Free for 1 domain; Starter $29/mo for 10; Agency $79/mo for 50; MSP $149/mo for 200";

export function VsLanding({ page }: { page: VsPage }) {
  return (
    <article className="container-dg py-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: page.h1,
          url: page.path,
        }}
      />
      <p className="text-[var(--accent)] text-sm font-semibold tracking-wide uppercase">Comparison</p>
      <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mt-3 max-w-3xl">{page.h1}</h1>
      <p className="muted text-lg mt-4 max-w-3xl">{page.summary}</p>
      <div className="mt-8 max-w-2xl"><DomainGrader cta="Grade a domain free" toolPath={page.path} /></div>

      <div className="card overflow-x-auto mt-10">
        <table className="w-full text-sm">
          <thead className="bg-[#0b1626] text-left">
            <tr>
              <th className="p-3"> </th>
              <th className="p-3">MailDNSCheck</th>
              <th className="p-3">{page.competitor}</th>
            </tr>
          </thead>
          <tbody>
            {page.rows.map(([label, us, them]) => (
              <tr key={label} className="border-t border-[var(--line)] align-top">
                <td className="p-3">{label}</td>
                <td className="p-3">{us}</td>
                <td className="p-3 muted">{them}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted text-xs mt-3">
        {page.competitor} details are from its public pricing page (<a href={page.sourceUrl} rel="nofollow noopener" target="_blank" className="underline">{page.sourceUrl.replace(/^https:\/\//, "")}</a>), checked December 23, 2026. {page.sourceNote} Plans change, so confirm current details with {page.competitor}. {page.competitor} is a trademark of its owner; MailDNSCheck is not affiliated with it.
      </p>

      <section className="grid md:grid-cols-2 gap-4 mt-12">
        <div className="card p-5">
          <h2 className="font-semibold">When {page.competitor} may fit better</h2>
          <p className="muted text-sm mt-2">{page.bestForThem}</p>
        </div>
        <div className="card p-5">
          <h2 className="font-semibold">When MailDNSCheck may fit better</h2>
          <p className="muted text-sm mt-2">{page.bestForUs}</p>
        </div>
      </section>

      <section className="mt-12 max-w-3xl">
        <h2 className="text-lg font-semibold">More comparisons</h2>
        <div className="flex flex-wrap gap-2 mt-3">
          {[["/vs/mxtoolbox", "vs MxToolbox"], ["/vs/easydmarc", "vs EasyDMARC"], ["/vs/dmarcian", "vs dmarcian"], ["/for/agencies", "For agencies & MSPs"], ["/pricing", "MailDNSCheck pricing"]]
            .filter(([href]) => href !== page.path)
            .map(([href, label]) => <Link key={href} href={href} className="btn btn-ghost text-sm">{label}</Link>)}
        </div>
      </section>

      <MonitorCta heading="Try MailDNSCheck on your own domains" body="Run the free grader on any domain without an account, then monitor one domain free after signup." />
      <FaqSection faqs={page.faqs} />
    </article>
  );
}
