import Link from "next/link";
import { DomainGrader } from "@/components/domain-grader";
import { JsonLd } from "@/components/json-ld";
import { faqJsonLd, type Faq } from "@/components/seo-landing";

export const CHROME_EXTENSION_URL =
  "https://chromewebstore.google.com/detail/maildnscheck-%E2%80%94-instant-sp/aoaehopgmdmmcafgepphoickaommldok";

export type FixGuideRecord = { label: string; host: string; type: string; value: string; note?: string };

export type FixGuideStep = { title: string; body: string; records?: FixGuideRecord[] };

export type FixGuideContent = {
  path: string;
  eyebrow: string;
  title: string;
  intro: string;
  graderCta?: string;
  recordsHeading?: string;
  records?: FixGuideRecord[];
  steps: FixGuideStep[];
  tips?: string[];
  faqs: Faq[];
  related: Array<[string, string]>;
};

function RecordTable({ records }: { records: FixGuideRecord[] }) {
  return (
    <div className="card overflow-x-auto mt-3">
      <table className="w-full text-sm">
        <thead className="text-left muted">
          <tr>
            <th className="p-3">Record</th>
            <th className="p-3">Host / name</th>
            <th className="p-3">Type</th>
            <th className="p-3">Value (copy-paste)</th>
          </tr>
        </thead>
        <tbody>
          {records.map((r) => (
            <tr key={r.label + r.host} className="border-t border-[var(--line)] align-top">
              <td className="p-3 font-medium">{r.label}</td>
              <td className="p-3 mono whitespace-nowrap">{r.host}</td>
              <td className="p-3">{r.type}</td>
              <td className="p-3">
                <code className="mono break-all">{r.value}</code>
                {r.note ? <div className="muted text-xs mt-1">{r.note}</div> : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function FixGuide({ guide }: { guide: FixGuideContent }) {
  return (
    <article className="container-dg py-14 max-w-4xl">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "HowTo",
            name: guide.title,
            step: guide.steps.map((step, index) => ({
              "@type": "HowToStep",
              position: index + 1,
              name: step.title,
              text: step.body,
            })),
          },
          faqJsonLd(guide.faqs),
        ]}
      />
      <p className="text-sm text-[var(--accent)] font-semibold">{guide.eyebrow}</p>
      <h1 className="text-4xl font-semibold mt-2">{guide.title}</h1>
      <p className="muted mt-4 max-w-3xl">{guide.intro}</p>

      <div className="mt-6 max-w-2xl">
        <DomainGrader placeholder="yourdomain.com" cta={guide.graderCta ?? "Check my domain live"} />
        <p className="muted text-xs mt-2">Free live SPF, DKIM, DMARC, MX, and blacklist check. No signup required.</p>
      </div>

      {guide.records?.length ? (
        <section className="mt-10">
          <h2 className="text-2xl font-semibold">{guide.recordsHeading ?? "Copy-paste DNS records"}</h2>
          <RecordTable records={guide.records} />
        </section>
      ) : null}

      <h2 className="text-2xl font-semibold mt-10">Step-by-step fix</h2>
      <ol className="mt-4 grid gap-3">
        {guide.steps.map((step, index) => (
          <li key={step.title} className="card p-4">
            <div className="font-medium"><span className="muted mr-2">{index + 1}.</span>{step.title}</div>
            <p className="muted text-sm mt-2">{step.body}</p>
            {step.records?.length ? <RecordTable records={step.records} /> : null}
          </li>
        ))}
      </ol>

      {guide.tips?.length ? (
        <section className="mt-10">
          <h2 className="text-2xl font-semibold">Common mistakes</h2>
          <ul className="mt-4 grid gap-2 text-sm muted list-disc pl-5">
            {guide.tips.map((tip) => <li key={tip}>{tip}</li>)}
          </ul>
        </section>
      ) : null}

      <section className="card p-6 mt-12">
        <h2 className="text-xl font-semibold">Keep these records passing 24/7</h2>
        <p className="muted mt-2">
          DNS changes, vendor migrations, and expired DKIM keys break authentication silently. MailDNSCheck re-checks your domains on a schedule and alerts you when SPF, DKIM, DMARC, blacklist, or SSL results change.
        </p>
        <div className="flex flex-wrap gap-3 mt-4">
          <Link href="/signup" className="btn btn-primary">Start 24/7 monitoring free</Link>
          <a href={CHROME_EXTENSION_URL} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
            Add the Chrome extension
          </a>
        </div>
        <p className="muted text-xs mt-3">One monitored domain is free. The Chrome extension checks the site you are viewing in one click.</p>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold">Frequently asked questions</h2>
        <div className="grid gap-3 mt-4">
          {guide.faqs.map((faq) => (
            <div key={faq.q} className="card p-4">
              <h3 className="font-medium">{faq.q}</h3>
              <p className="muted text-sm mt-2">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-semibold">Related guides and tools</h2>
        <div className="flex flex-wrap gap-2 mt-3 text-sm">
          {guide.related.map(([href, label]) => (
            <Link key={href} href={href} className="btn btn-ghost text-sm">{label}</Link>
          ))}
        </div>
      </section>
    </article>
  );
}
