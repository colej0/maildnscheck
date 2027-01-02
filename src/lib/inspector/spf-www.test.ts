import { describe, expect, it } from "vitest";
import { inspectDomain } from "./index";
import { createMemoryResolver } from "./dns";

const baseSpf = "v=spf1 mx include:_spf.example.com ~all";
function resolver(extra: Record<string, string[]> = {}) {
  return createMemoryResolver({
    txt: {
      "example.com": [baseSpf],
      "_spf.example.com": ["v=spf1 -all"],
      ...extra,
    },
  });
}
const check = (domain: string, r = resolver()) => inspectDomain(domain, { resolver: r, skipNetworkExtras: true });

describe("SPF on requested www hosts", () => {
  it("returns the requested host's SPF alongside the unchanged base-domain SPF", async () => {
    const base = await check("example.com");
    const result = await check("https://www.example.com/", resolver({ "www.example.com": ["verification=abc", "v=spf1 -all"] }));
    expect(result.domain).toBe("example.com");
    expect(result.requestedDomain).toBe("www.example.com");
    expect(result.spf).toEqual(base.spf);
    expect(result.requestedHostSpf).toMatchObject({
      domain: "www.example.com",
      present: true,
      record: "v=spf1 -all",
      records: ["v=spf1 -all"],
      valid: true,
    });
    expect(result.score).toBe(base.score);
    expect(result.fixes).toEqual(base.fixes);
  });

  it("keeps existing output when the www host has no SPF record", async () => {
    const result = await check("www.example.com", resolver({ "www.example.com": ["verification=abc"] }));
    expect(result.requestedHostSpf).toBeUndefined();
    expect(result.spf.record).toBe(baseSpf);
  });

  it("does not query a www host for a base-domain check", async () => {
    const r = resolver({ "www.example.com": ["v=spf1 -all"] });
    const calls: string[] = [];
    const original = r.resolveTxt;
    r.resolveTxt = async (name: string) => {
      calls.push(name);
      return original(name);
    };
    const result = await check("example.com", r);
    expect(calls).not.toContain("www.example.com");
    expect(result.requestedHostSpf).toBeUndefined();
  });

  it("shows the requested host's SPF even if the base domain has none", async () => {
    const r = createMemoryResolver({ txt: { "www.example.com": ["v=spf1 -all"] } });
    const result = await check("www.example.com", r);
    expect(result.spf.present).toBe(false);
  });

  it("reports multiple SPF records on the requested host", async () => {
    const result = await check("www.example.com", resolver({ "www.example.com": ["v=spf1 -all", "v=spf1 ~all"] }));
    expect(result.requestedHostSpf?.multipleRecords).toBe(true);
    expect(result.spf.record).toBe(baseSpf);
  });

  it("does not fail the existing check if the additional SPF lookup fails", async () => {
    const r = resolver();
    const original = r.resolveTxt;
    r.resolveTxt = async (name: string) => {
      if (name === "www.example.com") throw new Error("DNS failure");
      return original(name);
    };
    const result = await check("www.example.com", r);
    expect(result.spf.record).toBe(baseSpf);
    expect(result.requestedHostSpf).toBeUndefined();
  });
});
