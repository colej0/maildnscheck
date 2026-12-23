import { notFound } from "next/navigation";
import { DomainGrader } from "@/components/domain-grader";
import { JsonLd } from "@/components/json-ld";
import { ERRORS, getError } from "@/lib/seo";

export function generateStaticParams() {
  return ERRORS.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getError(slug);
  if (!page) return {};
  return { title: page.title, description: page.description };
}

export default async function ErrorFixPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getError(slug);
  if (!page) notFound();
  return (
    <article className="container-dg py-14 max-w-3xl">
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
      <p className="text-sm text-[var(--accent)] font-semibold">{page.code}</p>
      <h1 className="text-4xl font-semibold mt-2">{page.title}</h1>
      <p className="muted mt-4">{page.cause}</p>
      <div className="mt-6"><DomainGrader cta="Diagnose my domain" /></div>
      <h2 className="text-2xl font-semibold mt-10">Symptoms</h2>
      <ul className="mt-3 grid gap-2 muted">{page.symptoms.map((item) => <li key={item}>• {item}</li>)}</ul>
      <h2 className="text-2xl font-semibold mt-10">Fix</h2>
      <ol className="mt-3 grid gap-3">{page.fixes.map((item, index) => <li key={item} className="card p-4">{index + 1}. {item}</li>)}</ol>
      <h2 className="text-2xl font-semibold mt-10">FAQ</h2>
      <div className="grid gap-3 mt-4">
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
