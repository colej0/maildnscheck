import Link from "next/link";
import { rebrandStoredCopy } from "@/lib/brand";
import type { DmarcResult, InspectionResult, Severity } from "@/lib/inspector";
import { CopyButton } from "./copy-button";
import { ScoreRing } from "./score-ring";

const SEVERITY_COLOR: Record<Severity, string> = {
  critical: "var(--danger)",
  high: "#ff9b6b",
  medium: "var(--warn)",
  low: "var(--accent-2)",
  info: "var(--muted)",
};

export function CheckReport({
  result,
  monitorHref,
  showCta = true,
  whiteLabel = false,
  showChromeCta = false,
}: {
  result: InspectionResult;
  monitorHref?: string;
  showCta?: boolean;
  whiteLabel?: boolean;
  showChromeCta?: boolean;
}) {
  return (
    <div className="check-report grid gap-6">
      <div className="card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="text-sm muted mb-1">Live audit for</div>
          <h1 className="text-3xl font-semibold">{result.domain}</h1>
          <p className="muted mt-2">Checked in {result.durationMs} ms · {new Date(result.checkedAt).toUTCString()}</p>
        </div>
        <ScoreRing score={result.score} grade={result.grade} />
      </div>

      {showChromeCta && !whiteLabel ? (
        <div className="card px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-sm">
            <span className="font-semibold">Check any tab in 1 click</span>
            <span className="muted"> · Run SPF, DKIM &amp; DMARC checks on the site you&apos;re viewing, right from Chrome.</span>
          </div>
          <a
            href="https://chromewebstore.google.com/detail/maildnscheck-%E2%80%94-instant-sp/aoaehopgmdmmcafgepphoickaommldok"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost whitespace-nowrap text-sm"
          >
            Add to Chrome →
          </a>
        </div>
      ) : null}

      {showCta ? (
        <div className="card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="font-semibold">Monitor {result.domain} 24/7 — Free</div>
            <p className="muted text-sm">Daily DNS drift, blacklist, and SSL alerts. One domain on the free plan.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <Link prefetch={false} href={monitorHref ?? `/signup?domain=${encodeURIComponent(result.domain)}`} className="btn btn-primary">
              Monitor {result.domain} 24/7 — Free
            </Link>
            <Link prefetch={false} href="/pricing" className="btn btn-ghost">See paid plans</Link>
          </div>
        </div>
      ) : null}

      {result.requestedDomain && result.requestedDomain !== result.domain ? (
        <p className="card p-4 text-sm muted break-words">
          DMARC discovery started at {result.requestedDomain}. SPF, DKIM, MX, and the other mail checks show the records for {result.domain}, where a website&apos;s email is usually configured.{result.requestedHostSpf ? <> {result.requestedDomain} also publishes its own SPF record, shown below.</> : null} Monitoring also uses {result.domain}.
        </p>
      ) : null}

      <section className="grid md:grid-cols-4 gap-3">
        <Stat label="DMARC" value={dmarcSummary(result.dmarc)} />
        <Stat label="SPF lookups" value={`${result.spf.lookupCount}/10`} />
        <Stat label="DKIM" value={result.dkim.found ? result.dkim.selectors.map((s) => s.selector).join(", ") : "Not found"} />
        <Stat label="Blacklist" value={result.dnsbl.listed ? "Listed" : "Clear"} />
      </section>

      <section className="card p-6">
        <h2 className="text-xl font-semibold mb-4">Prioritized issues</h2>
        <div className="grid gap-3">
          {result.issues.map((issue) => (
            <div key={issue.id} className="border border-[var(--line)] rounded-xl p-4">
              <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: SEVERITY_COLOR[issue.severity] }}>
                {issue.severity.toUpperCase()}
              </div>
              <div className="font-medium mt-1">{rebrandStoredCopy(issue.title)}</div>
              <p className="muted text-sm mt-1">{rebrandStoredCopy(issue.detail)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-6">
        <h2 className="text-xl font-semibold mb-4">Copy-paste DNS fixes</h2>
        {result.fixes.length === 0 ? (
          <p className="muted">No DNS repairs needed from this scan.</p>
        ) : (
          <div className="grid gap-4">
            {result.fixes.map((fix) => (
              <div key={fix.id} className="border border-[var(--line)] rounded-xl p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-medium">{rebrandStoredCopy(fix.title)}</div>
                    <div className="text-xs muted mono mt-1">{fix.host} · {fix.type}</div>
                  </div>
                  <CopyButton value={rebrandStoredCopy(fix.value)} />
                </div>
                <pre className="mono text-sm mt-3 whitespace-pre-wrap break-all bg-[#0b1626] p-3 rounded-lg">{rebrandStoredCopy(fix.value)}</pre>
                <p className="muted text-sm mt-2">{rebrandStoredCopy(fix.note)}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="grid md:grid-cols-2 gap-4">
        {result.requestedHostSpf ? (
          <>
            <RecordCard
              title={"SPF for " + result.requestedHostSpf.domain + " (requested host)"}
              value={[
                ...result.requestedHostSpf.records,
                "DNS lookups: " + result.requestedHostSpf.lookupCount + "/" + result.requestedHostSpf.lookupLimit,
                ...result.requestedHostSpf.permerrorReasons,
              ].join("\n")}
            />
            <RecordCard title={"SPF for " + result.domain + " (base domain)"} value={result.spf.record ?? "No SPF record"} />
          </>
        ) : (
          <RecordCard title="SPF" value={result.spf.record ?? "No SPF record"} />
        )}
        <RecordCard title="DMARC" value={[
          result.dmarc.inheritance?.description,
          result.dmarc.record ?? "No DMARC record",
          result.dmarc.present ? result.dmarc.processingDetail : null,
          ...(result.dmarc.discovery?.warnings ?? []),
        ].filter(Boolean).join("\n")} />
        <RecordCard title="MX" value={result.mx.hosts.map((h) => `${h.priority} ${h.exchange}`).join("\n") || "No MX records"} />
        <RecordCard
          title="TLS"
          value={
            result.tls.reachable
              ? `${result.tls.issuer ?? "Unknown issuer"} · ${result.tls.daysRemaining ?? "?"} days left`
              : result.tls.error ?? "Unreachable"
          }
        />
      </section>

      {!whiteLabel ? (
        <p className="text-center text-sm muted">Audited with MailDNSCheck · SPF, DKIM, DMARC, DNSBL, and TLS in one pass.</p>
      ) : null}
    </div>
  );
}

function dmarcSummary(dmarc: DmarcResult): string {
  if (dmarc.present && dmarc.processing === "none") return "No DMARC processing";
  const policy = dmarc.effectivePolicy !== undefined ? dmarc.effectivePolicy : dmarc.policy;
  if (!policy) return dmarc.present ? "Invalid" : "Missing";
  const value = (dmarc.effectivePolicyTag ?? "p") + "=" + policy;
  if (dmarc.inherited) return value + " (inherited)";
  if (dmarc.processing === "fallback") return value + " (fallback)";
  return value;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-4">
      <div className="text-xs muted">{label}</div>
      <div className="font-semibold mt-1 break-all">{value}</div>
    </div>
  );
}

function RecordCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="card p-4">
      <div className="text-xs muted mb-2">{title}</div>
      <pre className="mono text-sm whitespace-pre-wrap break-all">{value}</pre>
    </div>
  );
}
