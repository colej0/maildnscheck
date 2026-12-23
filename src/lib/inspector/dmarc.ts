import { isDmarcRecord } from "./normalize";
import type { DmarcResult, DnsResolver } from "./types";

const POLICIES = new Set(["none", "quarantine", "reject"]);

export function parseDmarcRecord(record: string): Omit<DmarcResult, "present" | "record"> {
  const tags: Record<string, string> = {};
  const errors: string[] = [];
  const parts = record
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean);

  for (const part of parts) {
    const eq = part.indexOf("=");
    if (eq === -1) {
      errors.push(`Invalid DMARC tag "${part}"`);
      continue;
    }
    const key = part.slice(0, eq).trim().toLowerCase();
    const value = part.slice(eq + 1).trim();
    tags[key] = value;
  }

  if ((tags.v ?? "").toUpperCase() !== "DMARC1") {
    errors.push("DMARC record must start with v=DMARC1");
  }

  const policyRaw = (tags.p ?? "").toLowerCase();
  const policy = POLICIES.has(policyRaw) ? (policyRaw as DmarcResult["policy"]) : null;
  if (!policy) {
    errors.push("DMARC record is missing a valid p= policy (none, quarantine, or reject)");
  }

  const spRaw = (tags.sp ?? "").toLowerCase();
  const subdomainPolicy = spRaw ? (POLICIES.has(spRaw) ? (spRaw as DmarcResult["subdomainPolicy"]) : null) : null;
  if (spRaw && !subdomainPolicy) {
    errors.push(`Invalid DMARC subdomain policy sp=${tags.sp}`);
  }

  let pct: number | null = 100;
  if (tags.pct !== undefined) {
    const parsed = Number(tags.pct);
    if (!Number.isInteger(parsed) || parsed < 0 || parsed > 100) {
      errors.push(`Invalid DMARC pct=${tags.pct}`);
      pct = null;
    } else {
      pct = parsed;
    }
  }

  const rua = splitMailto(tags.rua);
  const ruf = splitMailto(tags.ruf);
  const adkim = tags.adkim === "s" || tags.adkim === "r" ? tags.adkim : tags.adkim ? null : "r";
  const aspf = tags.aspf === "s" || tags.aspf === "r" ? tags.aspf : tags.aspf ? null : "r";
  if (tags.adkim && !adkim) errors.push(`Invalid DMARC adkim=${tags.adkim}`);
  if (tags.aspf && !aspf) errors.push(`Invalid DMARC aspf=${tags.aspf}`);

  return {
    valid: errors.length === 0,
    policy,
    subdomainPolicy,
    pct,
    rua,
    ruf,
    adkim,
    aspf,
    fo: tags.fo ?? null,
    tags,
    errors,
  };
}

function splitMailto(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export async function inspectDmarc(domain: string, resolver: DnsResolver): Promise<DmarcResult> {
  const txt = await resolver.resolveTxt(`_dmarc.${domain}`);
  const records = txt.filter(isDmarcRecord);
  if (records.length === 0) {
    return {
      present: false,
      record: null,
      valid: false,
      policy: null,
      subdomainPolicy: null,
      pct: null,
      rua: [],
      ruf: [],
      adkim: null,
      aspf: null,
      fo: null,
      tags: {},
      errors: ["No DMARC record found at _dmarc." + domain],
    };
  }

  const record = records[0] ?? "";
  const parsed = parseDmarcRecord(record);
  if (records.length > 1) {
    parsed.errors.push("Multiple DMARC records found; receivers may ignore DMARC entirely");
    parsed.valid = false;
  }
  return {
    present: true,
    record,
    ...parsed,
  };
}
