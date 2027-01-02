import { inspectDomain } from "./index";
import { describe, expect, it } from "vitest";
import { parseDmarcRecord, inspectDmarc } from "./dmarc";
import { createMemoryResolver } from "./dns";

describe("DMARC parsing", () => {
  it("parses policy, alignment, pct, rua, and ruf", () => {
    const parsed = parseDmarcRecord(
      "v=DMARC1; p=quarantine; sp=reject; pct=50; rua=mailto:dmarc@example.com,mailto:reports@vendor.test; ruf=mailto:forensic@example.com; adkim=s; aspf=r; fo=1",
    );
    expect(parsed.valid).toBe(true);
    expect(parsed.policy).toBe("quarantine");
    expect(parsed.subdomainPolicy).toBe("reject");
    expect(parsed.pct).toBe(50);
    expect(parsed.rua).toEqual(["mailto:dmarc@example.com", "mailto:reports@vendor.test"]);
    expect(parsed.ruf).toEqual(["mailto:forensic@example.com"]);
    expect(parsed.adkim).toBe("s");
    expect(parsed.aspf).toBe("r");
    expect(parsed.fo).toBe("1");
  });

  it("loads the record from _dmarc.<domain>", async () => {
    const resolver = createMemoryResolver({
      txt: {
        "_dmarc.example.com": ["v=DMARC1; p=reject; rua=mailto:rua@example.com; pct=100"],
      },
    });
    const result = await inspectDmarc("example.com", resolver);
    expect(result.present).toBe(true);
    expect(result.policy).toBe("reject");
    expect(result.rua).toEqual(["mailto:rua@example.com"]);
    expect(result.pct).toBe(100);
  });

  it("reports a missing DMARC record", async () => {
    const result = await inspectDmarc("missing.test", createMemoryResolver({ txt: {} }));
    expect(result.present).toBe(false);
    expect(result.errors[0]).toMatch(/No DMARC record/);
  });
});

describe("RFC 9989 DMARC tags", () => {
  it.each(["none", "quarantine", "reject"])("accepts np=%s", (np) => {
    const parsed = parseDmarcRecord("v=DMARC1; p=reject; np=" + np);
    expect(parsed.valid).toBe(true);
    expect(parsed.errors).toEqual([]);
    expect(parsed.warnings).toEqual([]);
    expect(parsed.nonExistentSubdomainPolicy).toBe(np);
  });

  it.each(["y", "n", "u"])("accepts psd=%s", (psd) => {
    const parsed = parseDmarcRecord("v=DMARC1; p=quarantine; psd=" + psd);
    expect(parsed.valid).toBe(true);
    expect(parsed.psd).toBe(psd);
  });

  it.each(["y", "n"])("accepts t=%s", (t) => {
    const parsed = parseDmarcRecord("v=DMARC1; p=reject; t=" + t);
    expect(parsed.valid).toBe(true);
    expect(parsed.testMode).toBe(t);
  });

  it.each(["0", "25", "100", "invalid", ""])("treats pct=%s as deprecated, not an error", async (pct) => {
    const resolver = createMemoryResolver({ txt: {
      "_dmarc.example.com": ["v=DMARC1; p=reject; pct=" + pct + "; rua=mailto:dmarc@example.com"],
    } });
    const result = await inspectDomain("example.com", { resolver, skipNetworkExtras: true });
    expect(result.dmarc.valid).toBe(true);
    expect(result.dmarc.errors).toEqual([]);
    expect(result.dmarc.warnings).toHaveLength(1);
    expect(result.dmarc.warnings?.[0]).toContain("deprecated");
    expect(result.issues.find((issue) => issue.id === "dmarc-pct")?.severity).toBe("info");
    expect(result.issues.some((issue) => issue.id === "dmarc-invalid")).toBe(false);
  });

  it("accepts a record with all new tags and no pct", async () => {
    const resolver = createMemoryResolver({ txt: {
      "_dmarc.example.com": ["v=DMARC1; p=reject; sp=quarantine; np=reject; psd=n; t=y; rua=mailto:dmarc@example.com"],
    } });
    const result = await inspectDomain("example.com", { resolver, skipNetworkExtras: true });
    expect(result.dmarc).toMatchObject({
      valid: true, policy: "reject", nonExistentSubdomainPolicy: "reject", psd: "n", testMode: "y", errors: [], warnings: [],
    });
    expect(result.issues.filter((issue) => issue.id.startsWith("dmarc-")).map((issue) => [issue.id, issue.severity]))
      .toEqual([["dmarc-test-mode", "info"]]);
  });

  it.each([
    ["np=block", "np"], ["np=", "np"],
    ["psd=maybe", "psd"], ["psd=", "psd"],
    ["t=true", "t"], ["t=", "t"],
  ])("reports invalid %s", (tag, name) => {
    const parsed = parseDmarcRecord("v=DMARC1; p=reject; " + tag);
    expect(parsed.valid).toBe(false);
    expect(parsed.errors.some((error) => error.includes("DMARC " + name + "="))).toBe(true);
  });

  it("defaults an omitted policy to none and rejects an invalid explicit policy", () => {
    expect(parseDmarcRecord("v=DMARC1; rua=mailto:dmarc@example.com")).toMatchObject({ valid: true, policy: "none", psd: "u", testMode: "n" });
    expect(parseDmarcRecord("v=DMARC1; p=block")).toMatchObject({ valid: false, policy: null });
    expect(parseDmarcRecord("v=DMARC1; p=")).toMatchObject({ valid: false, policy: null });
  });

  it("ignores unknown tags and deprecates other removed tags", () => {
    const parsed = parseDmarcRecord("v=DMARC1; p=reject; future=value; rf=afrf; ri=86400");
    expect(parsed.valid).toBe(true);
    expect(parsed.warnings).toHaveLength(2);
    expect(parsed.warnings?.every((warning) => warning.includes("deprecated"))).toBe(true);
  });
});
