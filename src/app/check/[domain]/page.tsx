import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { CheckReport } from "@/components/check-report";
import { DomainGrader } from "@/components/domain-grader";
import { inspectDomain, normalizeDmarcDomain, normalizeDomain } from "@/lib/inspector";
import { boundedRateLimit, clientIpFromHeaders } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ domain: string }> }) {
  const { domain } = await params;
  const name = decodeURIComponent(domain);
  // Results pages are generated for any domain, so keep them out of search indexes
  // while leaving them usable and shareable (links on the page are still followed).
  return {
    title: `Deliverability audit for ${name}`,
    description: `Live SPF, DKIM, DMARC, blacklist, and SSL deliverability results for ${name}, with copy-paste DNS fixes.`,
    robots: { index: false, follow: true },
  };
}

export default async function CheckPage({
  params,
  searchParams,
}: {
  params: Promise<{ domain: string }>;
  searchParams: Promise<{ selector?: string }>;
}) {
  const { domain: raw } = await params;
  const { selector } = await searchParams;
  const domain = normalizeDomain(decodeURIComponent(raw));
  if (!domain) notFound();
  const headerStore = await headers();
  const ip = clientIpFromHeaders(headerStore);
  if (!boundedRateLimit("check-page", ip, 20, 60_000).ok) {
    return (
      <div className="container-dg py-16">
        <div className="card p-8">
          <h1 className="text-2xl font-semibold">Too many checks</h1>
          <p className="muted mt-2">Please wait a minute and try again.</p>
        </div>
      </div>
    );
  }
  const result = await inspectDomain(normalizeDmarcDomain(decodeURIComponent(raw)) ?? domain, { customSelector: selector });
  return (
    <div className="check-page container-dg py-10 grid gap-6">
      <DomainGrader placeholder={domain} showSelector cta="Re-check" />
      <CheckReport result={result} showChromeCta />
    </div>
  );
}
