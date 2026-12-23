import { describe, expect, it } from "vitest";
import { clientIpFromHeaders } from "./rate-limit";

describe("clientIpFromHeaders", () => {
  it("prefers platform headers and ignores a spoofed leftmost forwarded hop", () => {
    const headers = new Headers({
      "x-forwarded-for": "203.0.113.9, 198.51.100.20",
      "x-real-ip": "198.51.100.20",
    });
    expect(clientIpFromHeaders(headers)).toBe("198.51.100.20");
  });

  it("uses the rightmost forwarded address when that is the only proxy header", () => {
    const headers = new Headers({
      "x-forwarded-for": "203.0.113.9, 198.51.100.44",
    });
    expect(clientIpFromHeaders(headers)).toBe("198.51.100.44");
  });

  it("falls back when headers are missing or invalid", () => {
    expect(clientIpFromHeaders(new Headers({ "x-forwarded-for": "not-an-ip" }))).toBe("unknown");
  });
});
