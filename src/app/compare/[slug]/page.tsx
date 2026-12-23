import { notFound } from "next/navigation";
import { DomainGrader } from "@/components/domain-grader";
import { JsonLd } from "@/components/json-ld";
import { COMPARES, getCompare } from "@/lib/seo";

export function generateStaticParams() {
  return COMPARES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getCompare(slug);
  if (!page) return {};
  return { title: page.title, description: page.description };
}

export default async function ComparePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getCompare(slug);
  if (!page) notFound();
  return (
    <article className="container-dg py-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: page.faqs.map((faq) => ({
            "@type": "Question",
            name: faq.q,
            acceptedAnswer: { "@type": "Answer", text: faq.a },
          })),
        }}
      />
      <h1 className="text-4xl font-semibold">{page.title}</h1>
      <p className="muted mt-4 max-w-3xl">{page.summary}</p>
      <div className="mt-6 max-w-2xl"><DomainGrader cta="Grade a domain free" /></div>
      <div className="card overflow-hidden mt-10">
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
                <td className="p-3 muted">{row.them}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid gap-3 mt-8 max-w-3xl">
        {page.faqs.map((faq) => (
          <div key={faq.q} className="card p-4">
            <div className="font-medium">{faq.q}</div>
            <p className="muted text-sm mt-2">{faq.a}</p>
          </div>
        ))}
      </div>
    </article>
  );
}
