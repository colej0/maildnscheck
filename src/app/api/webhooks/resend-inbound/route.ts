import { NextResponse } from "next/server";
import { getResend } from "@/lib/email";
import { ingestResendEmail } from "@/lib/dmarc-ingest";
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

  let event: { type?: string; data?: { email_id?: string; to?: string[] } };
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

  const result = await ingestResendEmail(event.data.email_id, event.data.to ?? []);
  return NextResponse.json(result, { status: result.ok ? 200 : 422 });
}
