import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { GUIDES_UPDATED_ISO, GUIDES_UPDATED_LABEL } from "@/lib/site-dates";
import { LEGACY_REDIRECTS, legacyRedirect } from "@/lib/legacy-redirects";
import { compareHref } from "@/lib/seo-redirects";

describe("site audit regressions", () => {
  const entries = sitemap();
  const paths = entries.map((entry) => new URL(entry.url).pathname);

  it("uses the guide display date for every guide in the sitemap", () => {
    const guides = entries.filter((entry) => new URL(entry.url).pathname.startsWith("/guides/"));
    expect(guides.length).toBeGreaterThan(0);
    const changedToday = [
      "/guides/dmarc-quarantine-to-reject",
      "/guides/google-workspace-dmarc",
      "/guides/microsoft-365-dmarc",
    ];
    for (const guide of guides) {
      expect(guide.lastModified).toBe(changedToday.includes(new URL(guide.url).pathname) ? "2027-01-02" : GUIDES_UPDATED_ISO);
    }
    expect(GUIDES_UPDATED_LABEL).toBe(
      new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })
        .format(new Date(GUIDES_UPDATED_ISO + "T00:00:00Z")),
    );
  });

  it("redirects legacy URLs directly, with or without a trailing slash", () => {
    for (const [source, destination] of Object.entries(LEGACY_REDIRECTS)) {
      expect(legacyRedirect(source)).toBe(destination);
      expect(legacyRedirect(source + "/")).toBe(destination);
      expect(legacyRedirect(destination)).toBeNull();
      expect(paths).not.toContain(source);
      expect(paths).toContain(destination);
    }
    expect(compareHref("maildnscheck-vs-dmarcian")).toBe("/vs/dmarcian");
    expect(legacyRedirect("/compare/deliverguard-vs-valimail/")).toBe("/compare/maildnscheck-vs-valimail");
  });

})
