import { describe, expect, it } from "vitest";
import { generateFixes } from "./fixes";
import type { InspectionResult } from "./types";

function fixture(overrides: Partial<InspectionResult> = {}): Pick<InspectionResult, "domain" | "spf" | "dmarc" | "dkim" | "mx" | "mtaSts"> {
  return {
    domain: "acme.com",
    spf: {
      present: false,
      records: [],
      record: null,
      valid: false,
      permerror: false,
      permerrorReasons: [],
      lookupCount: 0,
      lookupLimit: 10,
      voidLookups: 0,
      allQualifier: null,
      mechanisms: [],
      includes: [],
      redirect: null,
      multipleRecords: false,
    },
    dmarc: {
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
      errors: [],
    },
    dkim: { found: false, selectors: [], probed: ["google"], customSelector: null },
    mx: {
      present: true,
      hosts: [{ exchange: "aspmx.l.google.com", priority: 1, ipv4: ["192.0.2.1"], ipv6: [] }],
      provider: "Google Workspace",
      providerId: "google",
    },
    mtaSts: { present: false, record: null, policyId: null, policyFetched: false, mode: null },
    ...overrides,
  };
}

describe("DNS fix generator", () => {
  it("suggests Google SPF, DMARC, DKIM, and MTA-STS records", () => {
    const fixes = generateFixes(fixture(), "dmarc+token@reports.example");
    const spf = fixes.find((fix) => fix.id === "spf");
    const dmarc = fixes.find((fix) => fix.id === "dmarc");
    const dkim = fixes.find((fix) => fix.id === "dkim");
    expect(spf?.value).toContain("include:_spf.google.com");
    expect(spf?.host).toBe("acme.com");
    expect(dmarc?.host).toBe("_dmarc.acme.com");
    expect(dmarc?.value).toContain("p=quarantine");
    expect(dmarc?.value).toContain("rua=mailto:dmarc+token@reports.example");
    expect(dkim?.host).toBe("google._domainkey.acme.com");
    expect(fixes.some((fix) => fix.id === "mta-sts")).toBe(true);
  });

  it("returns no SPF repair when SPF is already healthy", () => {
    const fixes = generateFixes(
      fixture({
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
          record: "v=DMARC1; p=reject; rua=mailto:dmarc@acme.com",
          valid: true,
          policy: "reject",
          subdomainPolicy: null,
          pct: 100,
          rua: ["mailto:dmarc@acme.com"],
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
        mtaSts: { present: true, record: "v=STSv1; id=1", policyId: "1", policyFetched: true, mode: "enforce" },
      }),
    );
    expect(fixes).toHaveLength(0);
  });
});
