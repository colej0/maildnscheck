import type { DmarcResult, DnsResolver } from "./types";
import { isDmarcRecord } from "./normalize";



export type DmarcProcessing = "normal" | "fallback" | "none";

export function isDmarcReportingUri(value: string): boolean {
  // RFC 9989 section 4.8 allows any URI and the obsolete !size suffix.
  const uri = value.trim().replace(/![0-9]+[kmgt]?$/, "");
  const match = /^([A-Za-z][A-Za-z0-9+.-]*):(.+)$/.exec(uri);
  if (!match) return false;
  const scheme = match[1].toLowerCase();
  const rest = match[2];
  if (!/^(?:[A-Za-z0-9._~:/?#[\]@!$&'()*+,;=-]|%[0-9A-Fa-f]{2})+$/.test(rest)) return false;
  if ((rest.match(/#/g) ?? []).length > 1) return false;
  if (scheme === "mailto") {
    const addresses = rest.split("?")[0];
    return /^[^@?/#]+@[^@?/#]+$/.test(addresses);
  }
  if (rest.startsWith("//")) {
    const authority = rest.slice(2).split(/[/?#]/)[0];
    if (!authority) return false;
  }
  if ((scheme === "http" || scheme === "https") && !rest.startsWith("//")) return false;
  try {
    new URL(uri);
    return true;
  } catch {
    return false;
  }
}

const POLICIES = new Set(["none", "quarantine", "reject"]);

export function parseDmarcRecord(record: string): Omit<DmarcResult, "present" | "record"> {
  const tags: Record<string, string> = {};
  const errors: string[] = [];
  const warnings: string[] = [];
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

  const validVersion = isDmarcRecord(record);
  if (!validVersion) {
    errors.push("DMARC record must start with v=DMARC1. The value DMARC1 is case-sensitive; receivers ignore records with any other version value.");
  }

  const rua = splitMailto(tags.rua);
  const ruf = splitMailto(tags.ruf);
  const hasValidRua = rua.some(isDmarcReportingUri);
  const policyRaw = tags.p === undefined && hasValidRua ? "none" : (tags.p ?? "").toLowerCase();
  const policy = POLICIES.has(policyRaw) ? (policyRaw as DmarcResult["policy"]) : null;
  if (!policy && !(tags.p === undefined && hasValidRua)) {
    errors.push(tags.p === undefined
      ? "DMARC record is missing a p= policy (none, quarantine, or reject)."
      : "DMARC record is missing a valid p= policy (none, quarantine, or reject)");
  }

  const npRaw = (tags.np ?? "").toLowerCase();
  let nonExistentSubdomainPolicy: DmarcResult["policy"] = null;
  if (tags.np !== undefined) {
    if (POLICIES.has(npRaw)) {
      nonExistentSubdomainPolicy = npRaw as DmarcResult["policy"];
    } else {
      errors.push(`Invalid DMARC np=${tags.np} (expected none, quarantine, or reject)`);
    }
  }

  const psdRaw = (tags.psd === undefined ? "u" : tags.psd).toLowerCase();
  const psd = psdRaw === "y" || psdRaw === "n" || psdRaw === "u" ? psdRaw : null;
  if (!psd) {
    errors.push(`Invalid DMARC psd=${tags.psd} (expected y, n, or u)`);
  }

  const tRaw = (tags.t === undefined ? "n" : tags.t).toLowerCase();
  const testMode = tRaw === "y" || tRaw === "n" ? tRaw : null;
  if (!testMode) {
    errors.push(`Invalid DMARC t=${tags.t} (expected y or n)`);
  }

  const spRaw = (tags.sp ?? "").toLowerCase();
  const subdomainPolicy = spRaw ? (POLICIES.has(spRaw) ? (spRaw as DmarcResult["subdomainPolicy"]) : null) : null;
  if (tags.sp !== undefined && !subdomainPolicy) {
    errors.push(`Invalid DMARC subdomain policy sp=${tags.sp}`);
  }

  let pct: number | null = 100;
  if (tags.pct !== undefined) {
    const value = tags.pct.trim();
    const parsed = Number(value);
    pct = /^[0-9]+$/.test(value) && parsed >= 0 && parsed <= 100 ? parsed : null;
  }
  const deprecatedTags = ["pct", "rf", "ri"].filter((tag) => tags[tag] !== undefined);
  for (const tag of deprecatedTags) {
    warnings.push(
      tag === "pct"
        ? "DMARC pct is deprecated: RFC 9989 removed this tag. The record is still accepted; consider removing pct and using t=y when testing a policy."
        : `DMARC ${tag} is deprecated: RFC 9989 removed this tag. The record is still accepted.`,
    );
  }

  const adkim = tags.adkim === "s" || tags.adkim === "r" ? tags.adkim : tags.adkim ? null : "r";
  const aspf = tags.aspf === "s" || tags.aspf === "r" ? tags.aspf : tags.aspf ? null : "r";
  if (tags.adkim && !adkim) errors.push(`Invalid DMARC adkim=${tags.adkim}`);
  if (tags.aspf && !aspf) errors.push(`Invalid DMARC aspf=${tags.aspf}`);

  const policyProblems: string[] = [];
  if (tags.p === undefined) policyProblems.push("p is missing");
  else if (!POLICIES.has(tags.p.toLowerCase())) policyProblems.push('p="' + tags.p + '" is invalid');
  for (const name of ["sp", "np"]) {
    if (tags[name] !== undefined && !POLICIES.has(tags[name].toLowerCase())) {
      policyProblems.push(name + '="' + tags[name] + '" is invalid');
    }
  }
  let processing: DmarcProcessing = validVersion ? "normal" : "none";
  let processingDetail: string | null = null;
  if (!validVersion) {
    processingDetail = "Receivers ignore this record because it does not start with v=DMARC1. No DMARC processing is applied from this record.";
  } else if (policyProblems.length > 0) {
    const reason = "This DMARC record has a policy problem (" + policyProblems.join(", ") + "). ";
    if (hasValidRua) {
      processing = "fallback";
      processingDetail = reason + "Because rua contains a valid reporting URI, receivers treat the record as p=none under RFC 9989 section 4.10.1.";
    } else {
      processing = "none";
      processingDetail = reason + "Because rua does not contain a valid reporting URI, receivers apply no DMARC processing under RFC 9989 section 4.10.1.";
    }
    if (tags.p === undefined && processing === "fallback" && policyProblems.length === 1) {
      warnings.push(processingDetail);
    }
  }

  return {
    valid: errors.length === 0,
    policy,
    subdomainPolicy,
    nonExistentSubdomainPolicy,
    psd,
    testMode,
    warnings,
    pct,
    rua,
    ruf,
    adkim,
    aspf,
    effectivePolicy: processing === "none" ? null : processing === "fallback" ? "none" : policy,
    effectivePolicyTag: processing === "none" ? null : "p",
    processing,
    processingDetail,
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
  const author = domain.toLowerCase().replace(/\.$/, "");
  const queries: string[] = [];
  const discoveryWarnings: string[] = [];
  let ignoredRecord: string | undefined;
  const found: Array<{ domain: string; record: string; parsed: ReturnType<typeof parseDmarcRecord> }> = [];
  let current = author;

  for (let i = 0; i < 8; i++) {
    const name = "_dmarc." + current;
    queries.push(name);
    let txt: string[];
    if (i === 0) {
      txt = await resolver.resolveTxt(name);
    } else {
      try {
        txt = await resolver.resolveTxt(name);
      } catch {
        txt = [];
        discoveryWarnings.push("DNS lookup failed at " + name + "; DMARC discovery may be incomplete.");
      }
    }

    const records = txt.filter(isDmarcRecord);
    for (const ignored of txt) {
      if (!isDmarcRecord(ignored) && /v\s*=\s*dmarc1/i.test(ignored)) {
        if (i === 0 && ignoredRecord === undefined) ignoredRecord = ignored;
        discoveryWarnings.push(
          "Ignored a record at " + name + " because DMARC records must start with v=DMARC1. The value DMARC1 is case-sensitive.",
        );
      }
    }
    if (records.length > 1) {
      discoveryWarnings.push(
        "Multiple DMARC records found at " + name + "; receivers discard all of them under RFC 9989 section 4.10. Publish exactly one DMARC record there.",
      );
    }
    if (records.length === 1) {
      const record = records[0];
      const parsed = parseDmarcRecord(record);
      const entry = { domain: current, record, parsed };
      if (i === 0) {
        return {
          present: true,
          record,
          ...parsed,
          inherited: false,
          inheritance: null,
          discovery: { queries, maxQueries: 8, warnings: discoveryWarnings },
        };
      }
      found.push(entry);
      if (parsed.psd === "n" || parsed.psd === "y") break;
    }

    const labels = current.split(".");
    if (labels.length <= 1) break;
    current = (i === 0 && labels.length >= 8 ? labels.slice(-7) : labels.slice(1)).join(".");
  }

  let selected = found[found.length - 1];
  if (selected?.parsed.psd === "y") {
    const psdLength = selected.domain.split(".").length;
    const organizationalDomain = author.split(".").slice(-(psdLength + 1)).join(".");
    selected = found.find((entry) => entry.domain === organizationalDomain) ?? selected;
  }

  if (!selected) {
    return {
      present: false,
      record: null,
      valid: false,
      policy: null,
      subdomainPolicy: null,
      effectivePolicy: null,
      effectivePolicyTag: null,
      processing: "none",
      processingDetail: "No applicable DMARC Policy Record was found; receivers apply no DMARC processing.",
      inherited: false,
      inheritance: null,
      discovery: { queries, maxQueries: 8, warnings: discoveryWarnings, ...(ignoredRecord ? { ignoredRecord } : {}) },
      pct: null,
      rua: [],
      ruf: [],
      adkim: null,
      aspf: null,
      fo: null,
      tags: {},
      errors: ["No DMARC record found at _dmarc." + author + " or any parent domain checked by the DMARC tree walk.", ...discoveryWarnings],
    };
  }

  const parsed = selected.parsed;
  let effectivePolicy = parsed.effectivePolicy ?? null;
  let effectivePolicyTag: DmarcResult["effectivePolicyTag"] = parsed.effectivePolicyTag ?? null;
  let exists: boolean | null = null;
  if (parsed.processing === "normal") {
    if (parsed.nonExistentSubdomainPolicy && resolver.domainExists) {
      try {
        exists = await resolver.domainExists(author);
      } catch {
        exists = null;
      }
    }
    if (parsed.nonExistentSubdomainPolicy && exists === null) {
      discoveryWarnings.push(
        "Could not determine whether " + author + " exists in DNS. The existing-subdomain policy is shown; if the domain does not exist, np=" + parsed.nonExistentSubdomainPolicy + " applies.",
      );
    }
    if (exists === false && parsed.nonExistentSubdomainPolicy) {
      effectivePolicy = parsed.nonExistentSubdomainPolicy;
      effectivePolicyTag = "np";
    } else if (parsed.subdomainPolicy) {
      effectivePolicy = parsed.subdomainPolicy;
      effectivePolicyTag = "sp";
    }
  }

  const recordName = "_dmarc." + selected.domain;
  return {
    present: true,
    record: selected.record,
    ...parsed,
    effectivePolicy,
    effectivePolicyTag,
    warnings: [...(parsed.warnings ?? []), ...discoveryWarnings],
    inherited: true,
    inheritance: {
      domain: selected.domain,
      recordName,
      publishedPolicy: parsed.policy,
      description: "Inherited from " + selected.domain + " via " + recordName,
    },
    discovery: { queries, maxQueries: 8, warnings: discoveryWarnings },
  };
}
