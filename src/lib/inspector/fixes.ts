import type { DnsFix, InspectionResult } from "./types";

const PROVIDER_SPF: Record<string, string> = {
  google: "v=spf1 include:_spf.google.com ~all",
  microsoft: "v=spf1 include:spf.protection.outlook.com ~all",
  proton: "v=spf1 include:_spf.protonmail.ch ~all",
  zoho: "v=spf1 include:zohomail.com ~all",
  fastmail: "v=spf1 include:spf.messagingengine.com ~all",
  amazon: "v=spf1 include:amazonses.com ~all",
  godaddy: "v=spf1 include:secureserver.net ~all",
};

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

  if (!dmarc.present || dmarc.policy === "none" || dmarc.rua.length === 0 || !dmarc.valid) {
    const policy = !dmarc.present || dmarc.policy === "none" ? "quarantine" : dmarc.policy ?? "quarantine";
    fixes.push({
      id: "dmarc",
      title: dmarc.present ? "Strengthen DMARC and enable reporting" : "Publish a DMARC record",
      host: `_dmarc.${domain}`,
      type: "TXT",
      value: `v=DMARC1; p=${policy}; rua=mailto:${rua}; ruf=mailto:${rua}; pct=100; adkim=r; aspf=r; fo=1`,
      note: "Start with p=none only if you still need a monitoring window. Google and Yahoo expect a published DMARC record; enforcement is p=quarantine or p=reject.",
    });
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
