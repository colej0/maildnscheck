import { describe, expect, it } from "vitest";
import { signCronPayload, verifyCronRequest } from "./cron-auth";

describe("cron HMAC auth", () => {
  it("accepts a valid signature and rejects a bad one", () => {
    process.env.CRON_SECRET = "test-cron-secret";
    const body = "";
    const timestamp = String(Date.now());
    const signature = signCronPayload("test-cron-secret", timestamp, body);
    const ok = verifyCronRequest(
      new Request("http://localhost/api/cron/check-domains", {
        headers: {
          "x-maildnscheck-cron-timestamp": timestamp,
          "x-maildnscheck-cron-signature": signature,
        },
      }),
      body,
    );
    expect(ok.ok).toBe(true);

    const bad = verifyCronRequest(
      new Request("http://localhost/api/cron/check-domains", {
        headers: {
          "x-maildnscheck-cron-timestamp": timestamp,
          "x-maildnscheck-cron-signature": "00",
        },
      }),
      body,
    );
    expect(bad.ok).toBe(false);

    const legacy = verifyCronRequest(
      new Request("http://localhost/api/cron/check-domains", {
        headers: {
          "x-deliverguard-cron-timestamp": timestamp,
          "x-deliverguard-cron-signature": signature,
        },
      }),
      body,
    );
    expect(legacy.ok).toBe(true);
  });
});
