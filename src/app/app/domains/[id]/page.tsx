import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { CheckReport } from "@/components/check-report";
import { DomainActions } from "@/components/domain-actions";
import { ruaAddressForToken } from "@/lib/dmarc-ingest";
import { DMARC_RUA_EMAIL } from "@/lib/env";
import { rebrandStoredCopy } from "@/lib/brand";
import { CopyButton } from "@/components/copy-button";
import type { InspectionResult } from "@/lib/inspector";
import { PLAN_HISTORY_DAYS } from "@/lib/plans";

export const dynamic = "force-dynamic";

export default async function DomainDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const domain = await prisma.domain.findFirst({
    where: { id, userId: user.id },
    include: {
      snapshots: { orderBy: { checkedAt: "desc" }, take: 20 },
      alerts: { orderBy: { createdAt: "desc" }, take: 10 },
      dmarcReports: { orderBy: { dateBegin: "desc" }, take: 30 },
    },
  });
  if (!domain) notFound();

  const result = domain.lastResultJson as InspectionResult | null;
  const historyDays = PLAN_HISTORY_DAYS[user.plan];
  const reports = domain.dmarcReports.filter((report) => report.dateBegin >= new Date(Date.now() - historyDays * 86400000));
  const total = reports.reduce((sum, report) => sum + report.totalMessages, 0);
  const passed = reports.reduce((sum, report) => sum + report.passedMessages, 0);
  const passRate = total ? Math.round((passed / total) * 100) : null;
  const rua = ruaAddressForToken(domain.ruaToken);
  const dmarcSnippet = `v=DMARC1; p=quarantine; rua=mailto:${rua}; pct=100; adkim=r; aspf=r`;

  return (
    <div className="container-dg py-10 grid gap-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">{domain.hostname}</h1>
          <p className="muted mt-1">History window: {historyDays} days · Share token ready</p>
        </div>
        <DomainActions id={domain.id} shareToken={domain.shareToken} />
      </div>

      <div className="card p-5">
        <div className="font-semibold">DMARC RUA reporting address</div>
        <p className="muted text-sm mt-1">MailDNSCheck receives aggregate reports at {DMARC_RUA_EMAIL}. Add this domain-specific mailbox to your DMARC rua tag so Google, Microsoft, and Yahoo can send reports for {domain.hostname}.</p>
        <div className="flex items-center justify-between gap-3 mt-3">
          <pre className="mono text-sm break-all">{dmarcSnippet}</pre>
          <CopyButton value={dmarcSnippet} />
        </div>
      </div>

      <section className="card p-5">
        <h2 className="font-semibold">DMARC pass rate</h2>
        {passRate === null ? (
          <p className="muted text-sm mt-2">No aggregate reports ingested yet.</p>
        ) : (
          <div className="mt-4">
            <div className="text-3xl font-semibold">{passRate}%</div>
            <div className="h-3 rounded-full bg-[#0b1626] mt-3 overflow-hidden">
              <div className="h-full bg-[var(--accent)]" style={{ width: `${passRate}%` }} />
            </div>
            <p className="muted text-sm mt-2">{passed.toLocaleString()} passed · {(total - passed).toLocaleString()} failed · {reports.length} reports</p>
          </div>
        )}
      </section>

      {result ? <CheckReport result={result} showCta={false} /> : <div className="card p-5 muted">No check stored yet. Run Check now.</div>}

      <section className="card p-5">
        <h2 className="font-semibold mb-3">Snapshot history</h2>
        <ul className="grid gap-2 text-sm">
          {domain.snapshots.map((snapshot) => (
            <li key={snapshot.id} className="flex justify-between gap-3 border-b border-[var(--line)] pb-2">
              <span>{snapshot.checkedAt.toISOString().slice(0, 16).replace("T", " ")}</span>
              <span>Score {snapshot.score}</span>
              <span className="muted">{snapshot.diffSummary ? rebrandStoredCopy(snapshot.diffSummary) : ""}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
