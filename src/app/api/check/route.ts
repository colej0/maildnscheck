import { NextResponse } from "next/server";
import { inspectDomain, normalizeDomain } from "@/lib/inspector";
import { boundedRateLimit, clientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const ip = clientIp(request);
  const limited = boundedRateLimit("check", ip, 20, 60_000);
  if (!limited.ok) {
    return NextResponse.json({ error: "Rate limit exceeded. Try again in a minute." }, { status: 429 });
  }
  const url = new URL(request.url);
  const domain = normalizeDomain(url.searchParams.get("domain") || "");
  if (!domain) return NextResponse.json({ error: "Enter a valid domain" }, { status: 400 });
  try {
    const result = await inspectDomain(url.searchParams.get("domain") || domain, { customSelector: url.searchParams.get("selector") || undefined });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Check failed" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const url = new URL(request.url);
  url.searchParams.set("domain", body.domain || "");
  if (body.selector) url.searchParams.set("selector", body.selector);
  return GET(new Request(url, { headers: request.headers }));
}
