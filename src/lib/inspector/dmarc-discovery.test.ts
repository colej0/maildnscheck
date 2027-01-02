import { describe, expect, it } from "vitest";
import { inspectDomain } from "./index";
import { inspectDmarc, parseDmarcRecord } from "./dmarc";
import { createMemoryResolver } from "./dns";
import { isDmarcRecord } from "./normalize";

function mocked(records: Record<string, string | string[]>, nonexistent: string[] = []) {
  const txt: Record<string, string[]> = {};
  for (const [domain, value] of Object.entries(records)) {
    txt["_dmarc." + domain] = Array.isArray(value) ? value : [value];
  }
  const resolver = createMemoryResolver({ txt, nonexistent });
  const calls: string[] = [];
  const original = resolver.resolveTxt;
  resolver.resolveTxt = async (name: string) => {
    if (name.startsWith("_dmarc.")) calls.push(name);
    return original(name);
  };
  return { resolver, calls };
}

const rua = "; rua=mailto:reports@example.com";
const check = (domain: string, resolver: ReturnType<typeof createMemoryResolver>) =>
  inspectDomain(domain, { resolver, skipNetworkExtras: true });

describe("RFC 9989 policy discovery", () => {
  it("uses a direct record without querying parents", async () => {
    const m = mocked({ "mail.example.com": "v=DMARC1; p=none" + rua, "example.com": "v=DMARC1; p=reject" + rua });
    const dmarc = await inspectDmarc("mail.example.com", m.resolver);
    expect(dmarc).toMatchObject({ present: true, inherited: false, inheritance: null, effectivePolicy: "none" });
    expect(m.calls).toEqual(["_dmarc.mail.example.com"]);
  });

  it("inherits and scores the parent policy without reporting DMARC missing", async () => {
    const parent = "v=DMARC1; p=reject; rua=mailto:dmarc-noreply@google.com";
    const m = mocked({ "google.com": parent });
    const inherited = await check("mail.google.com", m.resolver);
    const direct = await check("google.com", mocked({ "google.com": parent }).resolver);
    expect(inherited.dmarc).toMatchObject({
      present: true,
      valid: true,
      record: parent,
      policy: "reject",
      effectivePolicy: "reject",
      inherited: true,
      inheritance: {
        domain: "google.com",
        recordName: "_dmarc.google.com",
        description: "Inherited from google.com via _dmarc.google.com",
      },
    });
    expect(m.calls).toEqual(["_dmarc.mail.google.com", "_dmarc.google.com", "_dmarc.com"]);
    expect(inherited.issues.some((issue) => issue.id === "dmarc-missing")).toBe(false);
    expect(inherited.issues.find((issue) => issue.id === "dmarc-inherited")?.severity).toBe("info");
    expect(inherited.fixes.some((fix) => fix.id === "dmarc")).toBe(false);
    const dmarcIssues = (result: typeof inherited) =>
      result.issues.filter((issue) => issue.id.startsWith("dmarc-") && issue.id !== "dmarc-inherited");
    expect(dmarcIssues(inherited)).toEqual(dmarcIssues(direct));
  });

  it("limits a deep walk to the eight queries in RFC 9989", async () => {
    const domain = "a.b.c.d.e.f.g.h.i.j.mail.example.com";
    const m = mocked({ "c.d.e.f.g.h.i.j.mail.example.com": "v=DMARC1; p=reject; psd=n" });
    const result = await inspectDmarc(domain, m.resolver);
    const expected = [
      domain,
      "g.h.i.j.mail.example.com",
      "h.i.j.mail.example.com",
      "i.j.mail.example.com",
      "j.mail.example.com",
      "mail.example.com",
      "example.com",
      "com",
    ].map((name) => "_dmarc." + name);
    expect(m.calls).toEqual(expected);
    expect(result.discovery?.queries).toEqual(expected);
    expect(result.present).toBe(false);
  });

  it.each([7, 8, 9])("starts correctly for a domain with %i labels", async (count) => {
    const labels = Array.from({ length: count }, (_, i) => "l" + i);
    const m = mocked({});
    await inspectDmarc(labels.join("."), m.resolver);
    const expected = [labels.join(".")];
    let remaining = count > 8 ? labels.slice(-7) : labels.slice(1);
    while (remaining.length) {
      expected.push(remaining.join("."));
      remaining = remaining.slice(1);
    }
    expect(m.calls).toEqual(expected.map((name) => "_dmarc." + name));
    expect(m.calls.length).toBeLessThanOrEqual(8);
  });

  it("selects the highest record unless psd stops the walk", async () => {
    const base = {
      "sub.example.com": "v=DMARC1; p=none",
      "example.com": "v=DMARC1; p=reject",
      com: "v=DMARC1; p=quarantine; psd=y",
    };
    const psd = await inspectDmarc("mail.sub.example.com", mocked(base).resolver);
    expect(psd.inheritance?.domain).toBe("example.com");
    expect(psd.effectivePolicy).toBe("reject");

    const highest = await inspectDmarc("mail.sub.example.com", mocked({
      "sub.example.com": "v=DMARC1; p=none",
      "example.com": "v=DMARC1; p=reject",
    }).resolver);
    expect(highest.inheritance?.domain).toBe("example.com");

    const fromPsd = await inspectDmarc("mail.example.com", mocked({ com: "v=DMARC1; p=quarantine; psd=y" }).resolver);
    expect(fromPsd.inheritance?.domain).toBe("com");
    expect(fromPsd.effectivePolicy).toBe("quarantine");

    const m = mocked({
      "sub.example.com": "v=DMARC1; p=none; psd=n",
      "example.com": "v=DMARC1; p=reject",
    });
    const stopped = await inspectDmarc("mail.sub.example.com", m.resolver);
    expect(stopped.inheritance?.domain).toBe("sub.example.com");
    expect(m.calls).toEqual(["_dmarc.mail.sub.example.com", "_dmarc.sub.example.com"]);
  });

  it("discards multiple records at one target and continues", async () => {
    const m = mocked({
      "mail.sub.example.com": ["v=DMARC1; p=none", "v=DMARC1; p=none"],
      "sub.example.com": ["v=DMARC1; p=none", "v=DMARC1; p=quarantine"],
      "example.com": "v=DMARC1; p=reject",
    });
    const result = await inspectDmarc("mail.sub.example.com", m.resolver);
    expect(result.inheritance?.domain).toBe("example.com");
    expect(result.discovery?.warnings).toHaveLength(2);
  });

  it("applies sp to existing subdomains and np to nonexistent subdomains", async () => {
    const records = { "example.com": "v=DMARC1; p=none; sp=quarantine; np=reject" + rua };
    const m = mocked(records, ["gone.example.com"]);
    const existing = await check("mail.example.com", m.resolver);
    const missing = await check("gone.example.com", m.resolver);
    expect(existing.dmarc).toMatchObject({ effectivePolicy: "quarantine", effectivePolicyTag: "sp" });
    expect(missing.dmarc).toMatchObject({ effectivePolicy: "reject", effectivePolicyTag: "np" });
    expect(existing.issues.some((issue) => issue.id === "dmarc-none")).toBe(false);
    expect(missing.fixes.some((fix) => fix.id === "dmarc")).toBe(false);

    const inheritedNone = await check("mail.example.com", mocked({
      "example.com": "v=DMARC1; p=reject; sp=none" + rua,
    }).resolver);
    expect(inheritedNone.issues.find((issue) => issue.id === "dmarc-none")?.title).toBe("DMARC policy is sp=none");
    expect(inheritedNone.fixes.find((fix) => fix.id === "dmarc")).toMatchObject({
      host: "_dmarc.example.com",
      value: "v=DMARC1; p=reject; sp=quarantine" + rua,
    });
  });
});

describe("RFC 9989 missing and invalid policies", () => {
  const problems = ["", "p=bad", "p=", "p=reject; sp=bad", "p=reject; sp=", "p=reject; np=bad", "p=reject; np="];

  it.each(problems)("falls back to p=none with a valid rua: %s", async (problem) => {
    const record = ["v=DMARC1", problem, "rua=not-a-uri,mailto:reports@example.com"].filter(Boolean).join("; ");
    const result = await check("mail.example.com", mocked({ "example.com": record }).resolver);
    expect(result.dmarc).toMatchObject({ processing: "fallback", effectivePolicy: "none" });
    expect(result.issues.find((issue) => issue.id === "dmarc-policy-fallback")?.detail).toContain("treat the record as p=none");
    expect(parseDmarcRecord(result.fixes.find((fix) => fix.id === "dmarc")!.value)).toMatchObject({ valid: true, processing: "normal" });
  });

  it.each(problems.flatMap((problem) => [
    [problem, ""],
    [problem, "; rua=not-a-uri"],
    [problem, "; rua=mailto:"],
  ]))("applies no DMARC processing without a valid rua: %s %s", async (problem, reports) => {
    const record = ["v=DMARC1", problem].filter(Boolean).join("; ") + reports;
    const result = await check("example.com", mocked({ "example.com": record }).resolver);
    expect(result.dmarc).toMatchObject({ present: true, valid: false, processing: "none", effectivePolicy: null });
    const issue = result.issues.find((item) => item.id === "dmarc-no-processing");
    expect(issue?.severity).toBe("critical");
    expect(issue?.detail).toContain("no DMARC processing");
    expect(parseDmarcRecord(result.fixes.find((fix) => fix.id === "dmarc")!.value).valid).toBe(true);
  });

  it.each([
    "mailto:reports@example.com!10m",
    "https://example.com/dmarc",
  ])("accepts reporting URI %s", (uri) => {
    expect(parseDmarcRecord("v=DMARC1; p=bad; rua=" + uri).processing).toBe("fallback");
  });

  it.each(["https://", "reports@example.com", "mailto:reports", "http:example.com", "https://example.com/%ZZ"])(
    "rejects invalid reporting URI %s",
    (uri) => {
      expect(parseDmarcRecord("v=DMARC1; p=bad; rua=" + uri).processing).toBe("none");
    },
  );
});

describe("RFC 9989 version", () => {
  it.each([
    "v=dmarc1; p=reject",
    "v=Dmarc1; p=reject",
    "v=DMARC10; p=reject",
    "p=reject; v=DMARC1",
  ])("rejects %s", async (record) => {
    expect(isDmarcRecord(record)).toBe(false);
    expect(parseDmarcRecord(record).valid).toBe(false);
    const result = await check("example.com", mocked({ "example.com": record }).resolver);
    expect(result.dmarc.present).toBe(false);
    expect(result.issues.find((issue) => issue.id === "dmarc-missing")?.detail).toContain("case-sensitive");
  });

  it("accepts the exact version value and ignores a lowercase record during inheritance", async () => {
    expect(isDmarcRecord("v = DMARC1; p=reject")).toBe(true);
    const lowercase = "v=dmarc1; p=reject; sp=quarantine; adkim=s" + rua;
    const only = await check("solo.example", mocked({ "solo.example": lowercase }).resolver);
    expect(only.fixes.find((fix) => fix.id === "dmarc")?.value).toBe("v=DMARC1; p=reject; sp=quarantine; adkim=s" + rua);

    const inherited = await inspectDmarc("mail.example.com", mocked({
      "mail.example.com": lowercase,
      "example.com": "v=DMARC1; p=quarantine" + rua,
    }).resolver);
    expect(inherited.inherited).toBe(true);
    expect(inherited.effectivePolicy).toBe("quarantine");
  });
});

describe("DMARC fixes preserve existing settings", () => {
  it.each([
    ["v=DMARC1; p=none; sp=reject; adkim=s; aspf=s" + rua, "v=DMARC1; p=quarantine; sp=reject; adkim=s; aspf=s" + rua],
    ["v=DMARC1; p=reject; sp=none; np=reject; adkim=s; aspf=r; pct=50;", "v=DMARC1; p=reject; sp=none; np=reject; adkim=s; aspf=r; pct=50; rua=mailto:dmarc@example.com;"],
    ["v=DMARC1; p=quarantine; adkim=r; aspf=s", "v=DMARC1; p=quarantine; adkim=r; aspf=s; rua=mailto:dmarc@example.com"],
    ["v=DMARC1" + rua + "; sp=reject", "v=DMARC1; p=quarantine" + rua + "; sp=reject"],
  ])("changes only what is needed in %s", async (record, expected) => {
    const result = await check("example.com", mocked({ "example.com": record }).resolver);
    expect(result.fixes.find((fix) => fix.id === "dmarc")?.value).toBe(expected);
  });
});
