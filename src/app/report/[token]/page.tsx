import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { CheckReport } from "@/components/check-report";
import type { InspectionResult } from "@/lib/inspector";
import { canWhiteLabel } from "@/lib/plans";
import { isDatabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function SharedReportPage({ params }: { params: Promise<{ token: string }> }) {
  if (!isDatabaseConfigured()) notFound();
  const { token } = await params;
  const domain = await prisma.domain.findUnique({
    where: { shareToken: token },
    include: { user: true },
  });
  if (!domain || !domain.lastResultJson) notFound();
  const whiteLabel = domain.user.whiteLabel && canWhiteLabel(domain.user.plan);
  return (
    <div className="container-dg py-10 grid gap-6">
      <CheckReport result={domain.lastResultJson as InspectionResult} showCta={false} whiteLabel={whiteLabel} />
      {!whiteLabel ? (
        <div className="card p-5 text-center">
          <div className="font-semibold">Monitored by MailDNSCheck</div>
          <p className="muted text-sm mt-1">24/7 DMARC, SPF, blacklist, and SSL monitoring for agencies and in-house teams.</p>
          <Link prefetch={false} href="/signup" className="btn btn-primary mt-4">Start free</Link>
        </div>
      ) : null}
    </div>
  );
}
