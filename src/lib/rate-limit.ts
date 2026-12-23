import { isIP } from "node:net";

const hits = new Map<string, number[]>();
const MAX_KEYS = 5000;

function cleanIp(value: string | null | undefined): string | null {
  if (!value) return null;
  const candidate = value.split(",")[0]?.trim().replace(/^\[|\]$/g, "") ?? "";
  return isIP(candidate) ? candidate : null;
}

function rightmostForwardedIp(header: string | null): string | null {
  if (!header) return null;
  const parts = header
    .split(",")
    .map((part) => cleanIp(part))
    .filter((part): part is string => Boolean(part));
  return parts.at(-1) ?? null;
}

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const windowStart = now - windowMs;
  if (hits.size > MAX_KEYS) hits.clear();
  const recent = (hits.get(key) ?? []).filter((ts) => ts > windowStart);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return { ok: false, remaining: 0 };
  }
  recent.push(now);
  hits.set(key, recent);
  return { ok: true, remaining: limit - recent.length };
}

export function clientIpFromHeaders(headers: Headers) {
  return (
    cleanIp(headers.get("cf-connecting-ip")) ||
    cleanIp(headers.get("fly-client-ip")) ||
    cleanIp(headers.get("x-vercel-forwarded-for")) ||
    cleanIp(headers.get("x-real-ip")) ||
    rightmostForwardedIp(headers.get("x-forwarded-for")) ||
    "unknown"
  );
}

export function clientIp(request: Request) {
  return clientIpFromHeaders(request.headers);
}

export function boundedRateLimit(scope: string, ip: string, limit: number, windowMs: number) {
  const perClient = rateLimit(`${scope}:${ip}`, limit, windowMs);
  const global = rateLimit(`${scope}:global`, Math.max(limit * 20, 200), windowMs);
  return { ok: perClient.ok && global.ok, remaining: Math.min(perClient.remaining, global.remaining) };
}
