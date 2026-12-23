import { describe, expect, it } from "vitest";
import { collectIssues, gradeForScore, scoreFromIssues } from "./score";
import type { InspectionResult } from "./types";

function base(): Omit<InspectionResult, "score" | "grade" | "issues" | "fixes" | "durationMs" | "checkedAt"> {
  return {
    domain: "example.com",
    spf: {
      present: true,
      records: ["v=spf1 include:_spf.google.com -all"],
      record: "v=spf1 include:_spf.google.com -all",
      valid: true,
      permerror: false,
      permerrorReasons: [],
      lookupCount: 1,
      lookupLimit: 10,
      voidLookups: 0,
      allQualifier: "-",
      mechanisms: [],
      includes: ["_spf.google.com"],
      redirect: null,
      multipleRecords: false,
    },
    dmarc: {
      present: true,
      record: "v=DMARC1; p=reject; rua=mailto:dmarc@example.com; pct=100",
      valid: true,
      policy: "reject",
      subdomainPolicy: null,
      pct: 100,
      rua: ["mailto:dmarc@example.com"],
      ruf: [],
      adkim: "r",
      aspf: "r",
      fo: null,
      tags: {},
      errors: [],
    },
    dkim: {
      found: true,
      selectors: [{ selector: "google", present: true, record: "v=DKIM1; p=abc", publicKey: true, revoked: false }],
      probed: ["google"],
      customSelector: null,
    },
    mx: {
      present: true,
      hosts: [{ exchange: "aspmx.l.google.com", priority: 1, ipv4: ["192.0.2.1"], ipv6: [] }],
      provider: "Google Workspace",
      providerId: "google",
    },
    ns: ["ns1.example.com"],
    caa: [],
    mtaSts: { present: true, record: "v=STSv1; id=1", policyId: "1", policyFetched: true, mode: "enforce" },
    bimi: { present: true, record: "v=BIMI1; l=https://example.com/logo.svg", logoUrl: "https://example.com/logo.svg", authorityUrl: null },
    dnsbl: { checkedIps: ["192.0.2.1"], hits: [], listed: false, listsChecked: ["Spamhaus ZEN"] },
    tls: {
      reachable: true,
      issuer: "Let's Encrypt",
      subject: "example.com",
      validFrom: new Date().toISOString(),
      validTo: new Date(Date.now() + 80 * 86400000).toISOString(),
      daysRemaining: 80,
      expired: false,
      protocol: "TLSv1.3",
    },
  };
}

describe("deliverability scoring", () => {
  it("scores a healthy domain at 100", () => {
    const issues = collectIssues(base());
    expect(scoreFromIssues(issues)).toBe(100);
    expect(gradeForScore(100)).toBe("A");
  });

  it("drops the score when DMARC is missing", () => {
    const data = base();
    data.dmarc = { ...data.dmarc, present: false, policy: null, record: null, rua: [], valid: false };
    const issues = collectIssues(data);
    expect(issues.some((issue) => issue.id === "dmarc-missing")).toBe(true);
    expect(scoreFromIssues(issues)).toBeLessThanOrEqual(75);
  });

  it("treats blacklist hits and SPF lookup overflow as critical", () => {
    const data = base();
    data.spf = { ...data.spf, lookupCount: 12, permerror: true, valid: false };
    data.dnsbl = {
      checkedIps: ["192.0.2.1"],
      hits: [{ list: "Spamhaus ZEN", zone: "zen.spamhaus.org", ip: "192.0.2.1", listed: true, response: ["127.0.0.2"] }],
      listed: true,
      listsChecked: ["Spamhaus ZEN"],
    };
    const issues = collectIssues(data);
    expect(issues.some((issue) => issue.id === "spf-lookups")).toBe(true);
    expect(issues.some((issue) => issue.id === "dnsbl-listed")).toBe(true);
    expect(scoreFromIssues(issues)).toBeLessThan(60);
    expect(gradeForScore(scoreFromIssues(issues))).toMatch(/D|F/);
  });

  it("never returns a score outside 0-100", () => {
    expect(scoreFromIssues([])).toBe(100);
    expect(gradeForScore(82)).toBe("B");
    expect(gradeForScore(40)).toBe("F");
  });
});
