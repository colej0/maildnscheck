import { describe, expect, it } from "vitest";
import { COMPARES, ERRORS, GUIDES, allSeoPaths } from "./seo";

describe("programmatic SEO catalog", () => {
  it("ships at least 60 unique SSR paths", () => {
    const paths = allSeoPaths();
    expect(GUIDES.length).toBeGreaterThanOrEqual(30);
    expect(ERRORS.length).toBeGreaterThanOrEqual(20);
    expect(COMPARES.length).toBeGreaterThanOrEqual(10);
    expect(paths.length).toBeGreaterThanOrEqual(60);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it("uses the MailDNSCheck brand on comparison pages", () => {
    expect(COMPARES.every((page) => page.slug.startsWith("maildnscheck-vs-"))).toBe(true);
    expect(JSON.stringify({ GUIDES, ERRORS, COMPARES })).not.toMatch(/DeliverGuard|deliverguard/i);
  });
});
