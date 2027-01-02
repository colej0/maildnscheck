import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { inspectDomain, normalizeDomain } from "@/lib/inspector";
import { rateLimit } from "@/lib/rate-limit";
import { MSP_REQUIRED_MESSAGE, bearerApiKey, hashApiKey } from "@/lib/api-keys";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "no-store" };

function fail(status: number, error: string, code: string, extra: Record<string, string> = {}) {
  return NextResponse.json({ error, code }, { status, headers: { ...NO_STORE, ...extra } });
}

export async function GET(request: Request) {
  const auth = request.headers.get("authorization");
  if (!auth) {
    return fail(401, "Missing Authorization header. Send: Authorization: Bearer mdc_live_...", "missing_api_key", {
      "www-authenticate": "Bearer",
    });
  }
  const token = bearerApiKey(auth);
  if (!token) return fail(401, "Invalid API key format.", "invalid_api_key", { "www-authenticate": "Bearer" });

  const apiKey = await prisma.apiKey.findUnique({
    where: { keyHash: hashApiKey(token) },
    include: { user: { select: { plan: true } } },
  });
  if (!apiKey || apiKey.revokedAt) {
    return fail(401, "Invalid or revoked API key.", "invalid_api_key", { "www-authenticate": "Bearer" });
  }
  if (apiKey.user.plan !== "MSP") {
    return fail(403, MSP_REQUIRED_MESSAGE, "msp_required");
  }

  const limited = rateLimit(`v1:${apiKey.id}`, 60, 60_000);
  if (!limited.ok) {
    return fail(429, "Rate limit exceeded. Limit is 60 requests per minute per API key.", "rate_limited", {
      "retry-after": "60",
    });
  }

  const url = new URL(request.url);
  const rawDomain = url.searchParams.get("domain") || "";
  const domain = normalizeDomain(rawDomain);
  if (!domain) {
    return fail(400, "Provide a valid domain, for example ?domain=example.com", "invalid_domain");
  }
  const selector = url.searchParams.get("selector")?.trim() || undefined;
  if (selector && !/^[a-z0-9._-]{1,63}$/i.test(selector)) {
    return fail(400, "Invalid DKIM selector.", "invalid_selector");
  }

  prisma.apiKey
    .update({ where: { id: apiKey.id }, data: { lastUsedAt: new Date() } })
    .catch(() => undefined);

  try {
    const result = await inspectDomain(rawDomain, { customSelector: selector });
    return NextResponse.json(
      {
        domain: result.domain,
        score: result.score,
        grade: result.grade,
        spf: result.spf,
        ...(result.requestedDomain ? { requestedDomain: result.requestedDomain } : {}),
        ...(result.requestedHostSpf ? { requestedHostSpf: result.requestedHostSpf } : {}),
        dmarc: result.dmarc,
        dkim: result.dkim,
        mx: result.mx,
        blacklists: result.dnsbl,
        checkedAt: result.checkedAt,
        issues: result.issues,
        fixes: result.fixes,
      },
      { headers: NO_STORE },
    );
  } catch (error) {
    return fail(500, error instanceof Error ? error.message : "Check failed", "check_failed");
  }
}
