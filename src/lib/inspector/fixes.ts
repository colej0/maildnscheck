import type { DmarcResult, DnsFix, InspectionResult } from "./types";
import { isDmarcRecord } from "./normalize";

import { isDmarcReportingUri } from "./dmarc";

const VALID_POLICIES = ["none", "quarantine", "reject"];

function tagName(part: string): string {
  const eq = part.indexOf("=");
  return eq === -1 ? "" : part.slice(0, eq).trim().toLowerCase();
}

function tagValue(part: string): string {
  return part.slice(part.indexOf("=") + 1).trim();
}

function repairDmarcRecord(record: string, rua: string, dmarc: DmarcResult): string {
  const parts = record.split(";");
  const indexOf = (name: string) => {
    let found = -1;
    parts.forEach((part, index) => {
      if (tagName(part) === name) found = index;
    });
    return found;
  };
  const get = (name: string): string | undefined => {
    const index = indexOf(name);
    return index === -1 ? undefined : tagValue(parts[index]);
  };
  const set = (name: string, value: string) => {
    const index = indexOf(name);
    if (index !== -1) {
      const original = parts[index];
      const leading = original.match(/^\s*/)?.[0] ?? "";
      const trailing = original.match(/\s*$/)?.[0] ?? "";
      const eq = original.indexOf("=");
      parts[index] = original.slice(0, eq + 1) + value + (original.trim() ? trailing : "");
      if (!original.trim()) parts[index] = leading + name + "=" + value;
      return;
    }
    let position = parts.length;
    if (parts[parts.length - 1].trim() === "") position--;
    parts.splice(position, 0, (position === 0 ? "" : " ") + name + "=" + value);
  };
  const remove = (name: string) => {
    const index = indexOf(name);
    if (index !== -1) parts.splice(index, 1);
  };

  // Correct the version while preserving the remaining published settings.
  const versionIndex = indexOf("v");
  if (!isDmarcRecord(record)) {
    if (versionIndex !== -1) parts.splice(versionIndex, 1);
    if (parts.length > 0) parts[0] = " " + parts[0].trimStart();
    parts.unshift("v=DMARC1");
  }

  for (let i = parts.length - 1; i >= 0; i--) {
    if (parts[i].trim() && !parts[i].includes("=")) parts.splice(i, 1);
  }

  const p = get("p");
  const valid = (value: string | undefined) => value !== undefined && VALID_POLICIES.includes(value.toLowerCase());
  if (!valid(p)) {
    if (p === undefined) {
      parts.splice(1, 0, " p=quarantine");
    } else {
      set("p", "quarantine");
    }
  }

  const effectiveTag = dmarc.inherited ? (dmarc.effectivePolicyTag ?? "p") : "p";
  const policyToStrengthen = dmarc.processing === "fallback" ? "p" : effectiveTag;
  if (policyToStrengthen === "p") {
    if (get("p")?.toLowerCase() === "none") set("p", "quarantine");
  } else if (get(policyToStrengthen)?.toLowerCase() === "none") {
    set(policyToStrengthen, "quarantine");
  }

  // Invalid subdomain policies fall back to the policy that applies without them.
  if (get("sp") !== undefined && !valid(get("sp"))) remove("sp");
  if (get("np") !== undefined && !valid(get("np"))) {
    // Removing an invalid np would let sp or p apply, preserving other settings.
    remove("np");
  }
  if (get("psd") !== undefined && !["y", "n", "u"].includes((get("psd") ?? "").toLowerCase())) remove("psd");
  if (get("t") !== undefined && !["y", "n"].includes((get("t") ?? "").toLowerCase())) remove("t");
  for (const name of ["adkim", "aspf"]) {
    const value = get(name);
    if (value && value !== "s" && value !== "r") remove(name);
  }

  const existingRua = get("rua");
  if (!existingRua || !existingRua.split(",").some((uri) => isDmarcReportingUri(uri))) {
    set("rua", "mailto:" + rua);
  }

  return parts.join(";").trim();
}

const PROVIDER_SPF: Record<string, string> = {
  google: "v=spf1 include:_spf.google.com ~all",
  microsoft: "v=spf1 include:spf.protection.outlook.com ~all",
  proton: "v=spf1 include:_spf.protonmail.ch ~all",
  zoho: "v=spf1 include:zohomail.com ~all",
  fastmail: "v=spf1 include:spf.messagingengine.com ~all",
  amazon: "v=spf1 include:amazonses.com ~all",
  godaddy: "v=spf1 include:secureserver.net ~all",
};

function publicSuffixOrganizationalDomain(domain: string, dmarc: DmarcResult): string | null {
  if (!dmarc.present || !dmarc.inherited || !dmarc.inheritance) return null;
  const parent = dmarc.inheritance.domain;
  // RFC 9989 section 4.10.2: a psd=y record makes the domain directly below it
  // the Organizational Domain. A top-level domain is also a public suffix.
  if (dmarc.psd !== "y" && parent.includes(".")) return null;
  const labels = domain.split(".");
  const parentLength = parent.split(".").length;
  if (labels.length <= parentLength || !domain.endsWith("." + parent)) return null;
  return labels.slice(-(parentLength + 1)).join(".");
}

function publicSuffixFix(dmarc: DmarcResult, organizationalDomain: string, rua: string): DnsFix {
  const strengthen = (policy: string | null | undefined): string =>
    policy === "quarantine" || policy === "reject" ? policy : "quarantine";

  let policy = strengthen(dmarc.effectivePolicy);
  let sp = dmarc.subdomainPolicy ?? null;
  let np = dmarc.nonExistentSubdomainPolicy ?? null;

  if (dmarc.processing !== "normal") {
    policy = "quarantine";
    sp = null;
    np = null;
  } else if (dmarc.effectivePolicyTag === "np") {
    // The checked hostname does not exist. Give the Organizational Domain
    // the policy that applies to existing domains under the public suffix.
    policy = strengthen(dmarc.subdomainPolicy ?? dmarc.policy);
  }

  const parts = ["v=DMARC1", "p=" + policy];
  if (sp) parts.push("sp=" + strengthen(sp));
  if (np) {
    parts.push("np=" + (dmarc.effectivePolicyTag === "np" ? strengthen(np) : np));
  }
  parts.push("rua=mailto:" + rua);
  if (dmarc.adkim === "s") parts.push("adkim=s");
  if (dmarc.aspf === "s") parts.push("aspf=s");

  const suffix = dmarc.inheritance!.domain;
  return {
    id: "dmarc",
    title: "Publish a DMARC record for " + organizationalDomain,
    host: "_dmarc." + organizationalDomain,
    type: "TXT",
    value: parts.join("; "),
    note: "The current policy is inherited from the public suffix or public suffix domain " + suffix +
      " (" + dmarc.inheritance!.recordName + "), which you normally cannot edit. Publish your own record at _dmarc." +
      organizationalDomain + ". It will apply to " + organizationalDomain +
      " and its subdomains. Use a reporting address you control. Start with p=none only if you still need a monitoring window.",
  };
}

export function generateFixes(
  result: Pick<InspectionResult, "domain" | "spf" | "dmarc" | "dkim" | "mx" | "mtaSts">,
  ruaAddress?: string,
): DnsFix[] {
  const fixes: DnsFix[] = [];
  const { domain, spf, dmarc, dkim, mx, mtaSts } = result;
  const rua = ruaAddress ?? `dmarc@${domain}`;

  if (!spf.present || spf.multipleRecords || spf.allQualifier === "+" || spf.allQualifier === "?" || spf.lookupCount > 10) {
    const suggested = (mx.providerId && PROVIDER_SPF[mx.providerId]) || "v=spf1 include:_spf.google.com ~all";
    const merged =
      spf.present && spf.includes.length > 0 && !spf.multipleRecords
        ? `v=spf1 ${spf.includes.map((item) => `include:${item}`).join(" ")} ~all`
        : suggested;
    fixes.push({
      id: "spf",
      title: spf.multipleRecords ? "Merge into a single SPF record" : "Publish or repair SPF",
      host: domain,
      type: "TXT",
      value: spf.lookupCount > 10 ? merged : suggested,
      note:
        spf.lookupCount > 10
          ? "Keep every required include, then flatten or remove unused senders until recursive lookups are 10 or fewer."
          : mx.provider
            ? `Suggested SPF for detected provider ${mx.provider}. Add every ESP that sends mail for this domain.`
            : "Replace the include with every service that sends mail for this domain. Keep exactly one SPF record.",
    });
  }

  const appliedPolicy = dmarc.effectivePolicy !== undefined ? dmarc.effectivePolicy : dmarc.policy;
  if (!dmarc.present || appliedPolicy === "none" || dmarc.rua.length === 0 || !dmarc.valid) {
    const inherited = Boolean(dmarc.present && dmarc.inherited && dmarc.inheritance);
    const source = dmarc.present ? dmarc.record : dmarc.discovery?.ignoredRecord;
    const dmarcDomain = dmarc.checkedDomain ?? domain;
    const ownDmarcRecord = dmarc.present || Boolean(dmarc.discovery?.ignoredRecord);
    const host = inherited && dmarc.inheritance
      ? dmarc.inheritance.recordName
      : "_dmarc." + (ownDmarcRecord ? dmarcDomain : domain);
    const value = source
      ? repairDmarcRecord(source, rua, dmarc)
      : "v=DMARC1; p=quarantine; rua=mailto:" + rua;

    const organizationalDomain = publicSuffixOrganizationalDomain(dmarc.checkedDomain ?? domain, dmarc);
    if (organizationalDomain) {
      fixes.push(publicSuffixFix(dmarc, organizationalDomain, ruaAddress ?? ("dmarc@" + organizationalDomain)));
    } else {
      fixes.push({
        id: "dmarc",
        title: dmarc.present ? "Strengthen DMARC and enable reporting" : "Publish a DMARC record",
        host,
        type: "TXT",
        value,
        note: inherited && dmarc.inheritance
          ? "This domain inherits DMARC from " + dmarc.inheritance.domain + ". Edit that parent record, which also applies to other domains inheriting it, or publish a separate DMARC record for this domain."
          : "Start with p=none only if you still need a monitoring window. Google and Yahoo expect a published DMARC record; enforcement is p=quarantine or p=reject.",
      });
    }
  }

  if (!dkim.found) {
    const selector = mx.providerId === "microsoft" ? "selector1" : mx.providerId === "google" ? "google" : "default";
    fixes.push({
      id: "dkim",
      title: "Publish a DKIM public key",
      host: `${selector}._domainkey.${domain}`,
      type: "TXT",
      value: "v=DKIM1; k=rsa; p=PASTE_PUBLIC_KEY_FROM_YOUR_PROVIDER",
      note: "Copy the exact selector and public key from Google Workspace, Microsoft 365, or your ESP. Do not invent a key.",
    });
  }

  if (!mtaSts.present) {
    fixes.push({
      id: "mta-sts",
      title: "Publish MTA-STS",
      host: `_mta-sts.${domain}`,
      type: "TXT",
      value: "v=STSv1; id=20260101T000000;",
      note: `Also host a policy at https://mta-sts.${domain}/.well-known/mta-sts.txt with mode: testing, then enforce.`,
    });
  }

  return fixes;
}
