import { GUIDES_UPDATED_ISO, guideDateLabel, guideUpdated } from "@/lib/site-dates";
import { pageMetadata } from "@/components/seo-landing";
import { notFound } from "next/navigation";
import { DomainGrader } from "@/components/domain-grader";
import { GUIDES, getGuide } from "@/lib/seo";

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  return pageMetadata(guide.title, guide.description, `/guides/${guide.slug}`);
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();
  const updated = guideUpdated("/guides/" + guide.slug) ?? GUIDES_UPDATED_ISO;
  return (
    <article className="fix-guide container-dg py-14 max-w-3xl">
      <p className="text-sm text-[var(--accent)] font-semibold">{guide.platform}</p>
      <h1 className="text-4xl font-semibold mt-2">{guide.title}</h1>
      <p className="muted text-sm mt-3">
        By MailDNSCheck · <time dateTime={updated}>Updated {guideDateLabel(updated)}</time>
      </p>
      <p className="muted mt-4">{guide.summary}</p>
      <div className="mt-6">
        <DomainGrader placeholder="yourdomain.com" cta="Grade this stack" />
      </div>
      <h2 className="text-2xl font-semibold mt-10">Setup steps</h2>
      <ol className="mt-4 grid gap-3">
        {guide.steps.map((step, index) => (
          <li key={step} className="card p-4"><span className="muted mr-2">{index + 1}.</span>{step}</li>
        ))}
      </ol>
      <div className="card p-4 mt-6">
        <div className="text-sm muted">Typical SPF include</div>
        <pre tabIndex={0} role="region" aria-label="SPF record example" className="mono mt-2">v=spf1 {guide.spfInclude} ~all</pre>
        <div className="text-sm muted mt-4">Common DKIM selector</div>
        <pre tabIndex={0} role="region" aria-label="DKIM record host example" className="mono mt-2">{guide.dkimSelector}._domainkey.yourdomain.com</pre>
      </div>
      <h2 className="text-2xl font-semibold mt-10">FAQ</h2>
      <div className="grid gap-3 mt-4">
        {guide.faqs.map((faq) => (
          <div key={faq.q} className="card p-4">
            <div className="font-medium">{faq.q}</div>
            <p className="muted text-sm mt-2">{faq.a}</p>
          </div>
        ))}
      </div>
    </article>
  );
}
