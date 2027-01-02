const HOSTNAME_RE =
  /^(?=.{1,253}$)(?!-)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.(?!-)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

function cleanHost(input: string): string {
  let value = input.trim().toLowerCase();
  value = value.replace(/^https?:\/\//, "");
  value = value.split("/")[0] ?? value;
  value = value.split("?")[0] ?? value;
  value = value.split("#")[0] ?? value;
  value = value.replace(/:\d+$/, "");
  value = value.replace(/\.$/, "");
  return value;
}

/** Canonical domain used for stored and monitored domains; strips a leading www. */
export function normalizeDomain(input: string): string | null {
  if (!input) return null;
  let value = cleanHost(input);
  if (value.startsWith("www.")) value = value.slice(4);
  if (!HOSTNAME_RE.test(value)) return null;
  return value;
}

/** Exact hostname used for DMARC discovery (RFC 9989 section 4.10.1). */
export function normalizeDmarcDomain(input: string): string | null {
  if (!normalizeDomain(input)) return null;
  const value = cleanHost(input);
  return HOSTNAME_RE.test(value) ? value : null;
}

export function isSpfRecord(txt: string): boolean {
  return /^v=spf1(\s|$)/i.test(txt.trim());
}

export function isDmarcRecord(txt: string): boolean {
  return /^[vV][ \t]*=[ \t]*DMARC1[ \t]*(;[\s\S]*)?$/.test(txt.trim());
}
