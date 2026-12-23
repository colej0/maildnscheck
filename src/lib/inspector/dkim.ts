import { mapPool } from "./dns";
import type { DkimResult, DkimSelectorResult, DnsResolver } from "./types";

export const COMMON_DKIM_SELECTORS = [
  "google",
  "selector1",
  "selector2",
  "default",
  "k1",
  "s1",
  "s2",
  "resend",
  "mail",
  "dkim",
  "mandrill",
  "everlytickey1",
  "shopify",
  "klaviyo",
  "pm",
] as const;

function parseDkim(record: string): { publicKey: boolean; revoked: boolean } {
  const tags: Record<string, string> = {};
  for (const part of record.split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    tags[part.slice(0, eq).trim().toLowerCase()] = part.slice(eq + 1).trim();
  }
  const p = tags.p ?? "";
  return {
    publicKey: p.length > 0,
    revoked: tags.p !== undefined && p.length === 0,
  };
}

async function probeSelector(domain: string, selector: string, resolver: DnsResolver): Promise<DkimSelectorResult> {
  const name = `${selector}._domainkey.${domain}`;
  const txt = await resolver.resolveTxt(name);
  const record = txt.find((value) => /v=dkim1/i.test(value) || /(^|;)\s*p=/i.test(value)) ?? txt[0] ?? null;
  if (!record) {
    return { selector, present: false, record: null, publicKey: false, revoked: false };
  }
  const parsed = parseDkim(record);
  return {
    selector,
    present: true,
    record,
    publicKey: parsed.publicKey,
    revoked: parsed.revoked,
  };
}

export async function inspectDkim(
  domain: string,
  resolver: DnsResolver,
  customSelector?: string,
): Promise<DkimResult> {
  const selectors = [...COMMON_DKIM_SELECTORS];
  const custom = customSelector?.trim().toLowerCase() || null;
  if (custom && !selectors.includes(custom as (typeof COMMON_DKIM_SELECTORS)[number])) {
    selectors.push(custom as (typeof COMMON_DKIM_SELECTORS)[number]);
  }

  const results = await mapPool(selectors, 8, (selector) => probeSelector(domain, selector, resolver));
  return {
    found: results.some((item) => item.present && item.publicKey),
    selectors: results.filter((item) => item.present),
    probed: selectors,
    customSelector: custom,
  };
}
