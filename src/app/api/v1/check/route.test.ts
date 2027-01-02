import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db", () => ({
  prisma: {
    apiKey: {
      findUnique: async () => ({ id: "key", revokedAt: null, user: { plan: "MSP" } }),
      update: async () => ({}),
    },
  },
}));
vi.mock("@/lib/api-keys", () => ({
  MSP_REQUIRED_MESSAGE: "MSP required",
  bearerApiKey: () => "test",
  hashApiKey: () => "hash",
}));
vi.mock("@/lib/rate-limit", () => ({ rateLimit: () => ({ ok: true }) }));
vi.mock("@/lib/inspector", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/inspector")>();
  const { createMemoryResolver } = await import("@/lib/inspector/dns");
  return {
    ...actual,
    inspectDomain: (domain: string) => actual.inspectDomain(domain, {
      resolver: createMemoryResolver({
        txt: {
          "_dmarc.google.com": ["v=DMARC1; p=reject; rua=mailto:dmarc@google.com"],
          "google.com": ["v=spf1 -all"],
          "www.google.com": ["v=spf1 ~all"],
        },
      }),
      skipNetworkExtras: true,
    }),
  };
});

import { GET } from "./route";

describe("GET /api/v1/check DMARC inheritance", () => {
  it("adds inheritance information while retaining existing DMARC fields", async () => {
    const response = await GET(new Request("https://maildnscheck.com/api/v1/check?domain=mail.google.com", {
      headers: { authorization: "Bearer test" },
    }));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.dmarc).toMatchObject({
      present: true,
      valid: true,
      record: "v=DMARC1; p=reject; rua=mailto:dmarc@google.com",
      policy: "reject",
      subdomainPolicy: null,
      pct: 100,
      rua: ["mailto:dmarc@google.com"],
      ruf: [],
      adkim: "r",
      aspf: "r",
      fo: null,
      errors: [],
      inherited: true,
      effectivePolicy: "reject",
      inheritance: {
        domain: "google.com",
        recordName: "_dmarc.google.com",
        description: "Inherited from google.com via _dmarc.google.com",
      },
    });
    expect(body.dmarc.tags).toBeDefined();
  });

  it("adds the requested www host's SPF while keeping the base SPF", async () => {
    const response = await GET(new Request("https://maildnscheck.com/api/v1/check?domain=www.google.com", {
      headers: { authorization: "Bearer test" },
    }));
    const body = await response.json();
    expect(body.domain).toBe("google.com");
    expect(body.spf.record).toBe("v=spf1 -all");
    expect(body.requestedDomain).toBe("www.google.com");
    expect(body.requestedHostSpf).toMatchObject({ domain: "www.google.com", record: "v=spf1 ~all" });

    const base = await GET(new Request("https://maildnscheck.com/api/v1/check?domain=google.com", {
      headers: { authorization: "Bearer test" },
    }));
    const baseBody = await base.json();
    expect(baseBody.spf.record).toBe("v=spf1 -all");
    expect(baseBody.requestedHostSpf).toBeUndefined();
  });
});
