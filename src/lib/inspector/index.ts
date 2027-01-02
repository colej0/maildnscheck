import { createNodeResolver } from "./dns";
import { inspectBimi, inspectMtaSts } from "./extras";
import { inspectDkim } from "./dkim";
import { inspectDmarc } from "./dmarc";
import { inspectDnsbl } from "./dnsbl";
import { generateFixes } from "./fixes";
import { inspectMx } from "./mx";
import { normalizeDmarcDomain, normalizeDomain } from "./normalize";
import { collectIssues, gradeForScore, scoreFromIssues } from "./score";
import { inspectSpf } from "./spf";
import { inspectTls } from "./tls";
import type { InspectOptions, InspectionResult } from "./types";

export * from "./types";
export { normalizeDmarcDomain, normalizeDomain } from "./normalize";
export { parseDmarcRecord } from "./dmarc";
export { inspectSpf, parseSpfMechanisms } from "./spf";
export { generateFixes } from "./fixes";
export { collectIssues, gradeForScore, scoreFromIssues } from "./score";
export { createMemoryResolver, createNodeResolver } from "./dns";
export { COMMON_DKIM_SELECTORS } from "./dkim";

export async function inspectDomain(input: string, options: InspectOptions = {}): Promise<InspectionResult> {
  const domain = normalizeDomain(input);
  if (!domain) {
    throw new Error("Enter a valid domain such as example.com");
  }

  const dmarcDomain = normalizeDmarcDomain(input) ?? domain;
  const started = Date.now();
  const resolver = options.resolver ?? createNodeResolver();

  const [spf, dmarc, dkim, mx, ns, caa, mtaSts, bimi, tls, requestedSpf] = await Promise.all([
    inspectSpf(domain, resolver),
    inspectDmarc(dmarcDomain, resolver),
    inspectDkim(domain, resolver, options.customSelector),
    inspectMx(domain, resolver),
    resolver.resolveNs(domain),
    resolver.resolveCaa(domain),
    inspectMtaSts(domain, resolver, !options.skipNetworkExtras && !options.resolver),
    inspectBimi(domain, resolver),
    options.resolver || options.skipNetworkExtras
      ? Promise.resolve({
          reachable: false,
          issuer: null,
          subject: null,
          validFrom: null,
          validTo: null,
          daysRemaining: null,
          expired: false,
          protocol: null,
          error: "TLS skipped in offline inspection",
        })
      : inspectTls(domain),
    dmarcDomain !== domain
      ? inspectSpf(dmarcDomain, resolver).catch(() => null)
      : Promise.resolve(null),
  ]);

  const mxIps = mx.hosts.flatMap((host) => host.ipv4);
  const dnsbl =
    options.resolver || options.skipNetworkExtras
      ? { checkedIps: mxIps, hits: [], listed: false, listsChecked: [] }
      : await inspectDnsbl(mxIps);

  if (dmarcDomain !== domain) dmarc.checkedDomain = dmarcDomain;
  const partial = {
    domain,
    ...(requestedSpf?.present ? { requestedHostSpf: { domain: dmarcDomain, ...requestedSpf } } : {}),
    ...(dmarcDomain !== domain ? { requestedDomain: dmarcDomain } : {}),
    spf, dmarc, dkim, mx, ns, caa, mtaSts, bimi, dnsbl, tls,
  };
  const issues = collectIssues(partial);
  const score = scoreFromIssues(issues);
  const fixes = generateFixes(partial);

  return {
    ...partial,
    checkedAt: new Date().toISOString(),
    durationMs: Date.now() - started,
    score,
    grade: gradeForScore(score),
    issues,
    fixes,
  };
}

export function snapshotHashInput(result: InspectionResult) {
  return {
    spf: result.spf.record,
    dmarc: result.dmarc.record,
    mx: result.mx.hosts.map((host) => `${host.priority}:${host.exchange}`).sort(),
    ns: [...result.ns].sort(),
    dkim: result.dkim.selectors.map((selector) => selector.selector).sort(),
    tls: result.tls.validTo,
    blacklisted: result.dnsbl.listed,
  };
}
