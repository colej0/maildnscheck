import { NextResponse } from "next/server";
import { verifyCronRequest } from "@/lib/cron-auth";
import { runScheduledChecks } from "@/lib/monitor";
import { isDatabaseConfigured } from "@/lib/env";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.text();
  const auth = verifyCronRequest(request, body);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });
  if (!isDatabaseConfigured()) return NextResponse.json({ error: "DATABASE_URL is not configured" }, { status: 503 });
  const results = await runScheduledChecks(100);
  return NextResponse.json({ ok: true, checked: results.length, results });
}
