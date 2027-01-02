import { describe, expect, it } from "vitest";
import { inspectDomain, normalizeDomain, normalizeDmarcDomain } from "./index";
import { createMemoryResolver } from "./dns";

function setup(txt: Record<string, string[]>, nonexistent: string[] = []) {
  const resolver = createMemoryResolver({ txt, mx: { "ohio.edu": [{ exchange: "mx.ohio.edu", priority: 10 }] }, nonexistent });
  const calls: string[] = [];
  const original = resolver.resolveTxt;
  resolver.resolveTxt = async (name: string) => {
    calls.push(name);
    return original(name);
  };
  return { resolver, calls };
}
const dmarcCalls = (calls: string[]) => calls.filter((name) => name.startsWith("_dmarc."));

describe("DMARC discovery for www hostnames", () => {
  it("uses the exact www hostname's DMARC record and keeps other mail checks on the base domain", async () => {
    const own = "v=DMARC1; p=reject; adkim=s; aspf=s; rua=mailto:www@ohio.edu";
    const m = setup({
      "_dmarc.www.ohio.edu": [own],
      "_dmarc.ohio.edu": ["v=DMARC1; p=quarantine; rua=mailto:dmarc@ohio.edu"],
      "ohio.edu": ["v=spf1 -all"],
      "google._domainkey.ohio.edu": ["v=DKIM1; p=abc"],
    });
    const result = await inspectDomain("https://WWW.Ohio.edu/path", { resolver: m.resolver, skipNetworkExtras: true });
    expect(dmarcCalls(m.calls)).toEqual(["_dmarc.www.ohio.edu"]);
    expect(result.dmarc).toMatchObject({
      present: true, record: own, policy: "reject", effectivePolicy: "reject",
      adkim: "s", aspf: "s", inherited: false, checkedDomain: "www.ohio.edu",
    });
    expect(result.domain).toBe("ohio.edu");
    expect(result.requestedDomain).toBe("www.ohio.edu");
    expect(result.spf.record).toBe("v=spf1 -all");
    expect(result.dkim.found).toBe(true);
    expect(result.mx.hosts.map((host) => host.exchange)).toEqual(["mx.ohio.edu"]);
    // The www host is queried once, only to look for its own SPF record.
    expect(m.calls.filter((name) => name === "www.ohio.edu")).toEqual(["www.ohio.edu"]);
    expect(m.calls).not.toContain("google._domainkey.www.ohio.edu");
  });

  it("writes corrections for a direct www record at the www hostname", async () => {
    const m = setup({ "_dmarc.www.ohio.edu": ["v=DMARC1; p=none; adkim=s"] });
    const result = await inspectDomain("www.ohio.edu", { resolver: m.resolver, skipNetworkExtras: true });
    expect(result.fixes.find((fix) => fix.id === "dmarc")).toMatchObject({
      host: "_dmarc.www.ohio.edu",
      value: "v=DMARC1; p=quarantine; adkim=s; rua=mailto:dmarc@ohio.edu",
    });
  });

  it("walks parents only after the www hostname has no DMARC record", async () => {
    const m = setup({
      "_dmarc.www.ohio.edu": ["v=dmarc1; p=reject"],
      "_dmarc.ohio.edu": ["v=DMARC1; p=reject; sp=quarantine; rua=mailto:dmarc@ohio.edu"],
    });
    const result = await inspectDomain("www.ohio.edu", { resolver: m.resolver, skipNetworkExtras: true });
    expect(dmarcCalls(m.calls)).toEqual(["_dmarc.www.ohio.edu", "_dmarc.ohio.edu", "_dmarc.edu"]);
    expect(result.dmarc).toMatchObject({
      inherited: true, effectivePolicy: "quarantine",
      inheritance: { domain: "ohio.edu", description: "Inherited from ohio.edu via _dmarc.ohio.edu" },
    });
    expect(result.issues.find((issue) => issue.id === "dmarc-inherited")?.detail).toContain("www.ohio.edu has no DMARC record");
  });

  it("preserves stored and monitored domain normalization", () => {
    expect(normalizeDomain("https://www.Acme.com/login")).toBe("acme.com");
    expect(normalizeDmarcDomain("https://WWW.Acme.com./login")).toBe("www.acme.com");
    expect(normalizeDmarcDomain("not a domain")).toBeNull();
  });
});

describe("suggested fixes for public suffix policies", () => {
  const check = async (domain: string, txt: Record<string, string[]>, nonexistent: string[] = []) =>
    inspectDomain(domain, { resolver: setup(txt, nonexistent).resolver, skipNetworkExtras: true });

  it("publishes at the organizational domain below a top-level PSD", async () => {
    const result = await check("mail.california.gov", {
      "_dmarc.gov": ["v=DMARC1; p=reject; sp=none; np=reject; rua=mailto:dotgov_dmarc@cisa.dhs.gov; ruf=mailto:fail@cisa.dhs.gov; fo=1; psd=y"],
    });
    expect(result.dmarc.inheritance?.domain).toBe("gov");
    expect(result.fixes.find((fix) => fix.id === "dmarc")).toMatchObject({
      title: "Publish a DMARC record for california.gov",
      host: "_dmarc.california.gov",
      value: "v=DMARC1; p=quarantine; sp=quarantine; np=reject; rua=mailto:dmarc@california.gov",
    });
  });

  it("uses a multi-label PSD and the organizational domain for reporting", async () => {
    const result = await check("mail.minbuza.gov.nl", {
      "_dmarc.gov.nl": ["v=DMARC1; p=reject; np=reject; psd=y;"],
    });
    expect(result.fixes.find((fix) => fix.id === "dmarc")).toMatchObject({
      host: "_dmarc.minbuza.gov.nl",
      value: "v=DMARC1; p=reject; np=reject; rua=mailto:dmarc@minbuza.gov.nl",
    });
  });

  it("handles a private multi-label PSD declared with psd=y", async () => {
    const result = await check("www.team.example.com", {
      "_dmarc.example.com": ["v=DMARC1; p=none; psd=y"],
    });
    expect(result.fixes.find((fix) => fix.id === "dmarc")?.host).toBe("_dmarc.team.example.com");
  });

  it("treats an inherited top-level record as a public suffix", async () => {
    const result = await check("mail.example.test", { "_dmarc.test": ["v=DMARC1; p=none"] });
    expect(result.fixes.find((fix) => fix.id === "dmarc")?.host).toBe("_dmarc.example.test");
  });

  it("does not suggest a change when the inherited policy is already enforcing and reports", async () => {
    const result = await check("gone.california.gov", {
      "_dmarc.gov": ["v=DMARC1; p=reject; sp=none; np=reject; rua=mailto:dmarc@cisa.dhs.gov; psd=y"],
    }, ["gone.california.gov"]);
    expect(result.dmarc.effectivePolicy).toBe("reject");
    expect(result.fixes.some((fix) => fix.id === "dmarc")).toBe(false);
  });

  it("still edits an ordinary parent domain's record", async () => {
    const result = await check("mail.example.com", {
      "_dmarc.example.com": ["v=DMARC1; p=none; psd=n; rua=mailto:dmarc@example.com"],
    });
    expect(result.fixes.find((fix) => fix.id === "dmarc")).toMatchObject({
      host: "_dmarc.example.com",
      value: "v=DMARC1; p=quarantine; psd=n; rua=mailto:dmarc@example.com",
    });
  });
});
