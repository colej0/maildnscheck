import { describe, expect, it } from "vitest";
import { createMemoryResolver } from "./dns";
import { inspectSpf } from "./spf";

describe("SPF recursive lookup counting", () => {
  it("counts nested include lookups toward the RFC 7208 limit", async () => {
    const resolver = createMemoryResolver({
      txt: {
        "example.com": ["v=spf1 include:a.example.com include:b.example.com ~all"],
        "a.example.com": ["v=spf1 include:c.example.com ip4:192.0.2.10 ~all"],
        "c.example.com": ["v=spf1 ip4:192.0.2.11 ~all"],
        "b.example.com": ["v=spf1 ip4:192.0.2.12 ~all"],
      },
    });

    const result = await inspectSpf("example.com", resolver);
    expect(result.present).toBe(true);
    expect(result.lookupCount).toBe(3);
    expect(result.permerror).toBe(false);
    expect(result.allQualifier).toBe("~");
  });

  it("flags a permerror when recursive lookups exceed 10", async () => {
    const txt: Record<string, string[]> = {
      "example.com": [
        "v=spf1 include:s1.test include:s2.test include:s3.test include:s4.test include:s5.test include:s6.test include:s7.test include:s8.test include:s9.test include:s10.test include:s11.test ~all",
      ],
    };
    for (let i = 1; i <= 11; i++) {
      txt[`s${i}.test`] = ["v=spf1 ip4:192.0.2.1 ~all"];
    }
    const result = await inspectSpf("example.com", createMemoryResolver({ txt }));
    expect(result.lookupCount).toBe(11);
    expect(result.permerror).toBe(true);
    expect(result.permerrorReasons.some((reason) => reason.includes("exceeds"))).toBe(true);
  });

  it("counts redirect as a DNS lookup and follows the target", async () => {
    const resolver = createMemoryResolver({
      txt: {
        "example.com": ["v=spf1 redirect=_spf.example.com"],
        "_spf.example.com": ["v=spf1 include:mail.example.com ~all"],
        "mail.example.com": ["v=spf1 ip4:192.0.2.20 ~all"],
      },
    });
    const result = await inspectSpf("example.com", resolver);
    expect(result.redirect).toBe("_spf.example.com");
    expect(result.lookupCount).toBe(2);
    expect(result.permerror).toBe(false);
  });

  it("detects multiple SPF records as a permerror", async () => {
    const resolver = createMemoryResolver({
      txt: {
        "example.com": ["v=spf1 include:_spf.google.com ~all", "v=spf1 include:sendgrid.net ~all"],
      },
    });
    const result = await inspectSpf("example.com", resolver);
    expect(result.multipleRecords).toBe(true);
    expect(result.permerror).toBe(true);
  });

  it("detects overly permissive +all", async () => {
    const resolver = createMemoryResolver({
      txt: { "example.com": ["v=spf1 +all"] },
    });
    const result = await inspectSpf("example.com", resolver);
    expect(result.allQualifier).toBe("+");
    expect(result.lookupCount).toBe(0);
  });

  it("stops a crafted include fan-out once the DNS query budget is spent", async () => {
    const txt: Record<string, string[]> = {
      "example.com": [
        `v=spf1 ${Array.from({ length: 30 }, (_, index) => `include:v${index + 1}.test`).join(" ")} ~all`,
      ],
    };
    const result = await inspectSpf("example.com", createMemoryResolver({ txt }));
    expect(result.permerror).toBe(true);
    expect(result.lookupCount).toBeLessThanOrEqual(16);
    expect(result.permerrorReasons.some((reason) => /budget|exceeds|queries/i.test(reason))).toBe(true);
  });

  it("does not re-expand a diamond include graph", async () => {
    const resolver = createMemoryResolver({
      txt: {
        "example.com": ["v=spf1 include:a.example.com include:b.example.com ~all"],
        "a.example.com": ["v=spf1 include:c.example.com ~all"],
        "b.example.com": ["v=spf1 include:c.example.com ~all"],
        "c.example.com": ["v=spf1 ip4:192.0.2.30 ~all"],
      },
    });
    const result = await inspectSpf("example.com", resolver);
    expect(result.permerror).toBe(true);
    expect(result.permerrorReasons.some((reason) => reason.toLowerCase().includes("loop"))).toBe(true);
  });

  it("stops SPF evaluation when the wall-clock budget is exceeded", async () => {
    const resolver = createMemoryResolver({
      txt: {
        "example.com": ["v=spf1 include:slow.test ~all"],
        "slow.test": ["v=spf1 include:slower.test ~all"],
        "slower.test": ["v=spf1 ip4:192.0.2.1 ~all"],
      },
    });
    const resolveTxt = resolver.resolveTxt.bind(resolver);
    resolver.resolveTxt = async (name) => {
      await new Promise((resolve) => setTimeout(resolve, 800));
      return resolveTxt(name);
    };
    const result = await inspectSpf("example.com", resolver);
    expect(result.permerror).toBe(true);
    expect(result.permerrorReasons.some((reason) => reason.includes("time budget"))).toBe(true);
  });

  it("detects include loops", async () => {
    const resolver = createMemoryResolver({
      txt: {
        "example.com": ["v=spf1 include:a.example.com ~all"],
        "a.example.com": ["v=spf1 include:example.com ~all"],
      },
    });
    const result = await inspectSpf("example.com", resolver);
    expect(result.permerror).toBe(true);
    expect(result.permerrorReasons.some((reason) => reason.toLowerCase().includes("loop"))).toBe(true);
  });
});
