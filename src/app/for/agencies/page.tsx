import Link from "next/link";
import { DomainGrader } from "@/components/domain-grader";
import { FaqSection, MonitorCta, pageMetadata, type Faq } from "@/components/seo-landing";

export const metadata = pageMetadata(
  "Email Deliverability & DNS Monitoring for Agencies and MSPs",
  "Monitor client domains for SPF, DMARC, DKIM, blacklist, and SSL changes at a flat monthly rate: 50 domains for $79/mo on Agency with white-label reports, 200 domains for $149/mo on MSP.",
  "/for/agencies",
);

const faqs: Faq[] = [
  { q: "How many client domains can I monitor?", a: "Agency covers 50 domains for $79/month ($780/year). MSP covers 200 domains for $149/month ($1,500/year). Starter covers 10 domains for $29/month, and the free plan monitors 1 domain." },
  { q: "Can I share reports without MailDNSCheck branding?", a: "Yes. Agency and MSP include white-label shareable reports, which you can turn on in Settings." },
  { q: "Can I try it on a client domain first?", a: "Yes. The free grader checks any domain without an account, and the free plan monitors one domain after signup." },
  { q: "How will I know when a client changes DNS?", a: "MailDNSCheck compares each scheduled check with the previous result and records an alert when material DNS changes are detected, delivered by email and, on Starter and above, by Slack, Discord, or webhook." },
  { q: "How do I cancel?", a: "Paid plans are billed through Stripe, and you can manage or cancel the subscription from the billing portal in Settings." },
];

const rows: Array<[string, string, string, string]> = [
  ["Monitored domains", "10", "50", "200"],
  ["Monthly price", "$29", "$79", "$149"],
  ["Annual price", "$288", "$780", "$1,500"],
  ["History", "90 days", "1 year", "2 years"],
  ["DMARC RUA ingestion", "Included", "Included", "Included"],
  ["White-label shareable reports", "—", "Included", "Included"],
  ["REST API access", "—", "—", "Included"],
];

export default function Page() {
  return (
    <article className="container-dg py-14">
      <p className="text-[var(--accent)] text-sm font-semibold tracking-wide uppercase">For agencies and MSPs</p>
      <h1 className="text-4xl md:text-5xl font-semibold tracking-tight mt-3 max-w-3xl">Email Deliverability &amp; DNS Monitoring for Agencies and MSPs</h1>
      <p className="muted text-lg mt-4 max-w-2xl">Watch SPF, DMARC, DKIM, blacklist, and SSL health across client domains for one flat monthly price, and share white-label reports with clients.</p>
      <div className="mt-8 max-w-2xl"><DomainGrader cta="Grade a client domain free" toolPath="/for/agencies" /></div>
      <p className="muted text-sm mt-3">No login required for the free grader.</p>

      <section className="grid md:grid-cols-2 gap-4 mt-12">
        <div className="card p-6">
          <div className="text-sm muted">Agency</div>
          <div className="text-3xl font-semibold mt-1">$79<span className="text-base muted">/mo</span></div>
          <p className="muted mt-2">50 client domains, 15-minute critical checks, 1-year history, and white-label shareable reports.</p>
          <Link href="/pricing" className="btn btn-primary mt-4 text-sm">See Agency plan</Link>
        </div>
        <div className="card p-6">
          <div className="text-sm muted">MSP</div>
          <div className="text-3xl font-semibold mt-1">$149<span className="text-base muted">/mo</span></div>
          <p className="muted mt-2">200 domains, 15-minute critical checks, 2-year history, white-label reports, and REST API access.</p>
          <Link href="/pricing" className="btn btn-ghost mt-4 text-sm">See MSP plan</Link>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold">Flat-rate plans for client portfolios</h2>
        <div className="card overflow-x-auto mt-4">
          <table className="w-full text-sm">
            <thead className="bg-[#0b1626] text-left">
              <tr><th className="p-3"> </th><th className="p-3">Starter</th><th className="p-3">Agency</th><th className="p-3">MSP</th></tr>
            </thead>
            <tbody>
              {rows.map(([label, s, a, m]) => (
                <tr key={label} className="border-t border-[var(--line)]">
                  <td className="p-3">{label}</td><td className="p-3 muted">{s}</td><td className="p-3">{a}</td><td className="p-3">{m}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-4 mt-12">
        {[
          ["DNS change alerts", "Scheduled checks compare SPF, DMARC, DKIM, MX, blacklist, and SSL results and alert you when something material changes."],
          ["White-label client reports", "Share a report link for a client domain without MailDNSCheck branding on Agency and MSP."],
          ["Free grader for prospects", "Run a live check on any domain before onboarding a client, with no account needed."],
        ].map(([t, b]) => (
          <div key={t} className="card p-5"><h2 className="font-semibold">{t}</h2><p className="muted text-sm mt-2">{b}</p></div>
        ))}
      </section>

      <section className="mt-12 max-w-3xl">
        <h2 className="text-2xl font-semibold">Comparing tools?</h2>
        <div className="flex flex-wrap gap-2 mt-3">
          <Link href="/vs/mxtoolbox" className="btn btn-ghost text-sm">MailDNSCheck vs MxToolbox</Link>
          <Link href="/vs/easydmarc" className="btn btn-ghost text-sm">MailDNSCheck vs EasyDMARC</Link>
          <Link href="/vs/dmarcian" className="btn btn-ghost text-sm">MailDNSCheck vs dmarcian</Link>
        </div>
      </section>

      <MonitorCta heading="Start with one client domain for free" body="Create a free account to monitor one domain, then upgrade when you are ready to add the rest of your portfolio." />
      <FaqSection faqs={faqs} />
    </article>
  );
}
