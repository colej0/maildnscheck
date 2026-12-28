import { parsePayload, type ParsedReport } from "@domaincanary/dmarc-rua";
import { prisma } from "./db";
import { getResend } from "./email";
import { inboundDomain } from "./env";

export function ruaAddressForToken(token: string) {
  return `dmarc+${token}@${inboundDomain()}`;
}

export function tokenFromRecipient(address: string) {
  if (typeof address !== "string") return null;
  // Accept bare addresses and "Name <addr>" forms.
  const angled = address.match(/<([^>]+)>/);
  const email = (angled?.[1] ?? address).trim();
  const local = email.split("@")[0] ?? "";
  const match = local.match(/^dmarc\+([a-z0-9]+)$/i);
  return match?.[1] ?? null;
}

/** Collect every recipient address a Resend email.received event may carry. */
export function collectRecipients(data: {
  to?: unknown;
  cc?: unknown;
  bcc?: unknown;
  received_for?: unknown;
} | null | undefined) {
  const out: string[] = [];
  for (const field of [data?.to, data?.cc, data?.bcc, data?.received_for]) {
    if (typeof field === "string") out.push(field);
    else if (Array.isArray(field)) for (const v of field) if (typeof v === "string") out.push(v);
  }
  return out;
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

export type IngestResult =
  | { ok: true; ignored: true; reason: string }
  | { ok: true; domain: string; reports: number; skippedAttachments: number }
  | { ok: false; error: string };

/**
 * Ingest a received email as a DMARC aggregate report.
 *
 * Permanent, non-actionable cases (mail that is not addressed to a dmarc+<token>
 * RUA address, unknown tokens, attachments that are not DMARC reports) return
 * { ok: true, ignored } / skip so the webhook can answer 2xx. Resend treats any
 * non-2xx response as a failed delivery and disables endpoints after repeated
 * failures. Only transient failures (Resend API / download / database errors)
 * return { ok: false } so Resend retries them.
 */
export async function ingestResendEmail(emailId: string, recipients: string[]): Promise<IngestResult> {
  const token = recipients.map(tokenFromRecipient).find(Boolean);
  if (!token) return { ok: true, ignored: true, reason: "No MailDNSCheck RUA recipient found" };
  const domain = await prisma.domain.findUnique({ where: { ruaToken: token } });
  if (!domain) return { ok: true, ignored: true, reason: "Unknown RUA token" };

  const resend = getResend();
  if (!resend) return { ok: false, error: "RESEND_API_KEY is not configured" };

  const attachments = await resend.emails.receiving.attachments.list({ emailId });
  if (attachments.error) return { ok: false, error: attachments.error.message };

  const stored = [];
  let skippedAttachments = 0;
  for (const attachment of attachments.data?.data ?? []) {
    const detail = await resend.emails.receiving.attachments.get({
      emailId,
      id: attachment.id,
    });
    if (detail.error || !detail.data?.download_url) {
      return { ok: false, error: detail.error?.message ?? "Attachment download URL missing" };
    }
    const response = await fetch(detail.data.download_url);
    if (!response.ok) return { ok: false, error: `Attachment download failed (${response.status})` };
    const buffer = new Uint8Array(await response.arrayBuffer());
    try {
      const rows = await ingestAttachmentBytes(domain.id, buffer, attachment.filename ?? undefined);
      stored.push(...rows);
    } catch (err) {
      // Not a parseable DMARC report (e.g. a logo or unrelated attachment): skip it.
      skippedAttachments += 1;
      console.warn("Skipping unparseable inbound attachment", attachment.filename ?? attachment.id, err instanceof Error ? err.message : err);
    }
  }
  return { ok: true, domain: domain.hostname, reports: stored.length, skippedAttachments };
}
