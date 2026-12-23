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

  it("rejects a record without a valid p= policy", () => {
    const parsed = parseDmarcRecord("v=DMARC1; rua=mailto:dmarc@example.com");
    expect(parsed.valid).toBe(false);
    expect(parsed.policy).toBeNull();
    expect(parsed.errors.some((error) => error.includes("p="))).toBe(true);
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
