import { parsePayload, type ParsedReport } from "@domaincanary/dmarc-rua";
import { prisma } from "./db";
import { getResend } from "./email";
import { inboundDomain } from "./env";

export function ruaAddressForToken(token: string) {
  return `dmarc+${token}@${inboundDomain()}`;
}

export function tokenFromRecipient(address: string) {
  const local = address.split("@")[0] ?? "";
  const match = local.match(/^dmarc\+([a-z0-9]+)$/i);
  return match?.[1] ?? null;
}

function summarize(report: ParsedReport) {
  let total = 0;
  let passed = 0;
  let failed = 0;
  const sources: Record<string, { count: number; pass: number; fail: number }> = {};
  for (const record of report.records) {
    total += record.count;
    const ok = record.dkim === "pass" || record.spf === "pass";
    if (ok) passed += record.count;
    else failed += record.count;
    const key = record.sourceIp;
    sources[key] ??= { count: 0, pass: 0, fail: 0 };
    sources[key].count += record.count;
    if (ok) sources[key].pass += record.count;
    else sources[key].fail += record.count;
  }
  return { total, passed, failed, sources };
}

export async function storeParsedReports(domainId: string, reports: ParsedReport[]) {
  const stored = [];
  for (const report of reports) {
    const summary = summarize(report);
    const row = await prisma.dmarcReport.upsert({
      where: {
        domainId_orgName_reportId: {
          domainId,
          orgName: report.orgName,
          reportId: report.reportId,
        },
      },
      update: {
        totalMessages: summary.total,
        passedMessages: summary.passed,
        failedMessages: summary.failed,
        rawSummaryJson: { policy: report.policy, sources: summary.sources, skippedRecords: report.skippedRecords },
      },
      create: {
        domainId,
        orgName: report.orgName,
        reportId: report.reportId,
        dateBegin: new Date(report.dateBegin * 1000),
        dateEnd: new Date(report.dateEnd * 1000),
        totalMessages: summary.total,
        passedMessages: summary.passed,
        failedMessages: summary.failed,
        rawSummaryJson: { policy: report.policy, sources: summary.sources, skippedRecords: report.skippedRecords },
      },
    });
    stored.push(row);
  }
  return stored;
}

export async function ingestAttachmentBytes(domainId: string, bytes: Uint8Array, filename?: string) {
  const reports = await parsePayload(bytes, filename);
  return storeParsedReports(domainId, reports);
}

export async function ingestResendEmail(emailId: string, recipients: string[]) {
  const token = recipients.map(tokenFromRecipient).find(Boolean);
  if (!token) return { ok: false, error: "No MailDNSCheck RUA recipient found" };
  const domain = await prisma.domain.findUnique({ where: { ruaToken: token } });
  if (!domain) return { ok: false, error: "Unknown RUA token" };

  const resend = getResend();
  if (!resend) return { ok: false, error: "RESEND_API_KEY is not configured" };

  const attachments = await resend.emails.receiving.attachments.list({ emailId });
  if (attachments.error) return { ok: false, error: attachments.error.message };

  const stored = [];
  for (const attachment of attachments.data?.data ?? []) {
    const detail = await resend.emails.receiving.attachments.get({
      emailId,
      id: attachment.id,
    });
    if (detail.error || !detail.data?.download_url) continue;
    const response = await fetch(detail.data.download_url);
    const buffer = new Uint8Array(await response.arrayBuffer());
    const rows = await ingestAttachmentBytes(domain.id, buffer, attachment.filename ?? undefined);
    stored.push(...rows);
  }
  return { ok: true, domain: domain.hostname, reports: stored.length };
}
