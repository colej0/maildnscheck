import { NextResponse } from "next/server";
import { getResend } from "@/lib/email";
import { collectRecipients, ingestResendEmail } from "@/lib/dmarc-ingest";
import { isResendConfigured } from "@/lib/env";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isResendConfigured()) {
    return NextResponse.json({ error: "RESEND_API_KEY is not configured" }, { status: 503 });
  }
  const resend = getResend();
  if (!resend) return NextResponse.json({ error: "RESEND_API_KEY is not configured" }, { status: 503 });

  const payload = await request.text();
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "RESEND_WEBHOOK_SECRET is not configured" }, { status: 503 });
  }

  let event: {
    type?: string;
    data?: { email_id?: string; to?: unknown; cc?: unknown; bcc?: unknown; received_for?: unknown };
  };
  try {
    event = resend.webhooks.verify({
      payload,
      headers: {
        id: request.headers.get("svix-id") || "",
        timestamp: request.headers.get("svix-timestamp") || "",
        signature: request.headers.get("svix-signature") || "",
      },
      webhookSecret: secret,
    }) as typeof event;
  } catch {
    return NextResponse.json({ error: "Invalid Resend webhook signature" }, { status: 401 });
  }

  if (event.type !== "email.received" || !event.data?.email_id) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  // Always answer 2xx for mail we cannot or should not process (non-DMARC mail such as
  // messages to support@, unknown RUA tokens, unparseable attachments). Non-2xx responses
  // count as delivery failures and Resend disables the webhook after repeated failures.
  // Transient failures return 500 so Resend retries them.
  try {
    const result = await ingestResendEmail(event.data.email_id, collectRecipients(event.data));
    return NextResponse.json(result, { status: result.ok ? 200 : 500 });
  } catch (err) {
    console.error("Resend inbound ingest failed", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Inbound processing failed" }, { status: 500 });
  }
}
