import { afterEach, describe, expect, it } from "vitest";
import { DEFAULT_APP_URL, DMARC_RUA_EMAIL, SUPPORT_EMAIL, appUrl, inboundDomain } from "./env";

const original = process.env.NEXT_PUBLIC_APP_URL;

afterEach(() => {
  if (original === undefined) delete process.env.NEXT_PUBLIC_APP_URL;
  else process.env.NEXT_PUBLIC_APP_URL = original;
});

describe("appUrl", () => {
  it("defaults to the published MailDNSCheck URL when unset", () => {
    delete process.env.NEXT_PUBLIC_APP_URL;
    expect(appUrl()).toBe("https://maildnscheck.com");
    expect(DEFAULT_APP_URL).toBe("https://maildnscheck.com");
  });

  it("uses the MailDNSCheck support and RUA addresses", () => {
    expect(SUPPORT_EMAIL).toBe("support@maildnscheck.com");
    expect(DMARC_RUA_EMAIL).toBe("dmarc@maildnscheck.com");
    const original = process.env.RESEND_INBOUND_DOMAIN;
    delete process.env.RESEND_INBOUND_DOMAIN;
    expect(inboundDomain()).toBe("maildnscheck.com");
    if (original === undefined) delete process.env.RESEND_INBOUND_DOMAIN;
    else process.env.RESEND_INBOUND_DOMAIN = original;
  });
});
