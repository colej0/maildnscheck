import { createHmac } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  domain: null as null | { id: string; hostname: string },
  listResult: { data: { data: [] as { id: string; filename?: string }[] }, error: null as null | { message: string } },
  getResult: { data: { download_url: "https://example.com/att" }, error: null as null | { message: string } },
  parseThrows: false,
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    domain: { findUnique: vi.fn(async () => state.domain) },
    dmarcReport: { upsert: vi.fn(async () => ({ id: "r1" })) },
  },
}));

vi.mock("@domaincanary/dmarc-rua", () => ({
  parsePayload: vi.fn(async () => {
    if (state.parseThrows) throw new Error("no <feedback> element found in report");
    return [];
  }),
}));

vi.mock("@/lib/email", async () => {
  const { Resend } = await import("resend");
  return {
    getResend: () => {
      const client = new Resend(process.env.RESEND_API_KEY || "re_test");
      (client as unknown as { emails: unknown }).emails = {
        receiving: {
          attachments: {
            list: async () => state.listResult,
            get: async () => state.getResult,
          },
        },
      };
      return client;
    },
  };
});

import { POST } from "./route";
import { collectRecipients, tokenFromRecipient } from "@/lib/dmarc-ingest";

const SECRET = "whsec_" + Buffer.from("0123456789abcdef0123456789abcdef").toString("base64");

function signed(body: string, opts: { secret?: string; badSig?: boolean } = {}) {
  const id = "msg_test_1";
  const ts = String(Math.floor(Date.now() / 1000));
  const key = Buffer.from((opts.secret ?? SECRET).replace(/^whsec_/, ""), "base64");
  let sig = createHmac("sha256", key).update(`${id}.${ts}.${body}`).digest("base64");
  if (opts.badSig) sig = Buffer.from("nope").toString("base64");
  return new Request("https://maildnscheck.com/api/webhooks/resend-inbound", {
    method: "POST",
    headers: { "svix-id": id, "svix-timestamp": ts, "svix-signature": `v1,${sig}`, "content-type": "application/json" },
    body,
  });
}

const received = (data: Record<string, unknown>) => JSON.stringify({ type: "email.received", created_at: new Date().toISOString(), data });

beforeEach(() => {
  process.env.RESEND_API_KEY = "re_test";
  process.env.RESEND_WEBHOOK_SECRET = SECRET;
  state.domain = null;
  state.listResult = { data: { data: [] }, error: null };
  state.getResult = { data: { download_url: "https://example.com/att" }, error: null };
  state.parseThrows = false;
  vi.stubGlobal("fetch", vi.fn(async () => new Response(new Uint8Array([1, 2, 3]))));
});

describe("resend inbound webhook", () => {
  it("rejects an unsigned request with 401", async () => {
    const res = await POST(new Request("https://x/api/webhooks/resend-inbound", { method: "POST", body: "{}" }));
    expect(res.status).toBe(401);
  });

  it("rejects a bad signature with 401", async () => {
    const res = await POST(signed(received({ email_id: "e1", to: ["support@maildnscheck.com"] }), { badSig: true }));
    expect(res.status).toBe(401);
  });

  it("accepts a valid Svix signature", async () => {
    const res = await POST(signed(JSON.stringify({ type: "email.sent", data: {} })));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, ignored: true });
  });

  it("returns 200 ignored for non-DMARC mail (e.g. support@)", async () => {
    const res = await POST(signed(received({ email_id: "e1", to: ["support@maildnscheck.com"], received_for: ["support@maildnscheck.com"] })));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.ignored).toBe(true);
  });

  it("returns 200 ignored for an unknown RUA token", async () => {
    const res = await POST(signed(received({ email_id: "e1", to: ["dmarc+deadbeef@maildnscheck.com"] })));
    expect(res.status).toBe(200);
    expect((await res.json()).ignored).toBe(true);
  });

  it("finds the RUA token in received_for when to lacks it", async () => {
    state.domain = { id: "d1", hostname: "example.com" };
    const res = await POST(signed(received({ email_id: "e1", to: ["other@example.com"], received_for: ["dmarc+abc123@maildnscheck.com"] })));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, domain: "example.com", reports: 0 });
  });

  it("skips unparseable attachments and still returns 200", async () => {
    state.domain = { id: "d1", hostname: "example.com" };
    state.listResult = { data: { data: [{ id: "a1", filename: "logo.png" }] }, error: null };
    state.parseThrows = true;
    const res = await POST(signed(received({ email_id: "e1", to: ["dmarc+abc123@maildnscheck.com"] })));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, skippedAttachments: 1 });
  });

  it("returns 500 on a transient attachment-list error so Resend retries", async () => {
    state.domain = { id: "d1", hostname: "example.com" };
    state.listResult = { data: { data: [] }, error: { message: "upstream unavailable" } };
    const res = await POST(signed(received({ email_id: "e1", to: ["dmarc+abc123@maildnscheck.com"] })));
    expect(res.status).toBe(500);
  });
});

describe("recipient parsing", () => {
  it("extracts tokens from bare and display-name addresses", () => {
    expect(tokenFromRecipient("dmarc+abc123@maildnscheck.com")).toBe("abc123");
    expect(tokenFromRecipient("MailDNSCheck <dmarc+abc123@maildnscheck.com>")).toBe("abc123");
    expect(tokenFromRecipient("support@maildnscheck.com")).toBeNull();
  });

  it("collects to/cc/bcc/received_for", () => {
    expect(collectRecipients({ to: ["a@x"], cc: "b@x", received_for: ["c@x", 5] })).toEqual(["a@x", "b@x", "c@x"]);
    expect(collectRecipients(undefined)).toEqual([]);
  });
});
