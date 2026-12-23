import { createHash } from "node:crypto";
import { prisma } from "./db";
import { inspectDomain, snapshotHashInput, type InspectionResult } from "./inspector";
import { deliverAlert } from "./alerts";
import type { Domain, User } from "@prisma/client";

function hashSnapshot(result: InspectionResult) {
  return createHash("sha256").update(JSON.stringify(snapshotHashInput(result))).digest("hex");
}

function diffSummary(previous: InspectionResult | null, next: InspectionResult) {
  if (!previous) return "Initial snapshot";
  const changes: string[] = [];
  if (previous.spf.record !== next.spf.record) changes.push("SPF record changed");
  if (previous.dmarc.record !== next.dmarc.record) changes.push("DMARC record changed");
  if (JSON.stringify(previous.mx.hosts.map((h) => h.exchange)) !== JSON.stringify(next.mx.hosts.map((h) => h.exchange))) {
    changes.push("MX records changed");
  }
  if (previous.dnsbl.listed !== next.dnsbl.listed) {
    changes.push(next.dnsbl.listed ? "Domain became blacklisted" : "Blacklist listing cleared");
  }
  if (previous.tls.validTo !== next.tls.validTo) changes.push("TLS certificate changed");
  if (previous.score !== next.score) changes.push(`Score ${previous.score} → ${next.score}`);
  return changes.join("; ") || "No material DNS drift";
}

async function recordAlert(domain: Domain & { user: User }, severity: string, type: string, message: string) {
  const alert = await prisma.alertEvent.create({
    data: { domainId: domain.id, severity, type, message },
  });
  await deliverAlert({ user: domain.user, domain, alertId: alert.id, severity, type, message });
  return alert;
}

export async function persistInspection(domain: Domain & { user: User }, result: InspectionResult) {
  const previous = (domain.lastResultJson as InspectionResult | null) ?? null;
  const hash = hashSnapshot(result);
  const lastSnapshot = await prisma.dnsSnapshot.findFirst({
    where: { domainId: domain.id },
    orderBy: { checkedAt: "desc" },
  });
  const summary = diffSummary(previous, result);

  await prisma.dnsSnapshot.create({
    data: {
      domainId: domain.id,
      rawJson: result as object,
      hash,
      diffSummary: summary,
      score: result.score,
    },
  });

  await prisma.domain.update({
    where: { id: domain.id },
    data: {
      score: result.score,
      dmarcPolicy: result.dmarc.policy,
      spfLookups: result.spf.lookupCount,
      blacklisted: result.dnsbl.listed,
      sslExpiresAt: result.tls.validTo ? new Date(result.tls.validTo) : null,
      lastCheckedAt: new Date(),
      lastResultJson: result as object,
    },
  });

  if (lastSnapshot && lastSnapshot.hash !== hash) {
    await recordAlert(domain, "high", "dns_drift", `${domain.hostname}: ${summary}`);
  }
  if (result.dnsbl.listed && !previous?.dnsbl.listed) {
    await recordAlert(domain, "critical", "blacklist", `${domain.hostname} is listed on a DNS blacklist.`);
  }
  if (result.spf.lookupCount > 10 && (previous?.spf.lookupCount ?? 0) <= 10) {
    await recordAlert(domain, "critical", "spf_lookups", `${domain.hostname} SPF now uses ${result.spf.lookupCount}/10 lookups.`);
  }
  if (result.dmarc.policy !== previous?.dmarc.policy && previous?.dmarc.policy && result.dmarc.policy !== "reject") {
    const weakened = previous.dmarc.policy === "reject" || (previous.dmarc.policy === "quarantine" && result.dmarc.policy === "none");
    if (weakened || !result.dmarc.present) {
      await recordAlert(domain, "high", "dmarc_regression", `${domain.hostname} DMARC policy changed from ${previous.dmarc.policy} to ${result.dmarc.policy ?? "missing"}.`);
    }
  }
  if (result.tls.daysRemaining !== null && result.tls.daysRemaining < 14) {
    await recordAlert(domain, "medium", "ssl_expiry", `${domain.hostname} TLS certificate expires in ${result.tls.daysRemaining} days.`);
  }

  const recentReports = await prisma.dmarcReport.findMany({
    where: { domainId: domain.id, dateEnd: { gte: new Date(Date.now() - 7 * 86400000) } },
  });
  const total = recentReports.reduce((sum, report) => sum + report.totalMessages, 0);
  const failed = recentReports.reduce((sum, report) => sum + report.failedMessages, 0);
  if (total >= 20 && failed / total > 0.1) {
    await recordAlert(
      domain,
      "high",
      "dmarc_fail_spike",
      `${domain.hostname} DMARC unauthorized volume is ${Math.round((failed / total) * 100)}% over the last 7 days.`,
    );
  }

  return result;
}

export async function checkAndStoreDomain(domainId: string) {
  const domain = await prisma.domain.findUnique({
    where: { id: domainId },
    include: { user: true },
  });
  if (!domain) throw new Error("Domain not found");
  const result = await inspectDomain(domain.hostname, { customSelector: domain.customSelector ?? undefined });
  await persistInspection(domain, result);
  return result;
}

export async function runScheduledChecks(limit = 50) {
  const domains = await prisma.domain.findMany({
    include: { user: true },
    orderBy: { lastCheckedAt: "asc" },
    take: limit,
  });
  const results = [];
  for (const domain of domains) {
    try {
      const result = await inspectDomain(domain.hostname, { customSelector: domain.customSelector ?? undefined });
      await persistInspection(domain, result);
      results.push({ id: domain.id, hostname: domain.hostname, score: result.score, ok: true });
    } catch (error) {
      results.push({
        id: domain.id,
        hostname: domain.hostname,
        ok: false,
        error: error instanceof Error ? error.message : "check failed",
      });
    }
  }
  return results;
}
