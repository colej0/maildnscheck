/** Default guide date. Guide pages, schema, and sitemap share these dates. */
export const GUIDES_UPDATED_ISO = "2026-12-31";

/** Per-guide content update dates. Unchanged guides retain the default date. */
const GUIDE_DATES: Record<string, string> = {
  "/guides/dmarc-quarantine-to-reject": "2027-01-02",
  "/guides/google-workspace-dmarc": "2027-01-02",
  "/guides/microsoft-365-dmarc": "2027-01-02",
  "/guides/shopify-email-dmarc": "2027-01-02",
};

export function guideDateLabel(date: string): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(date + "T00:00:00Z"));
}

export const GUIDES_UPDATED_LABEL = guideDateLabel(GUIDES_UPDATED_ISO);

export function guideUpdated(path: string): string | undefined {
  if (!path.startsWith("/guides/")) return undefined;
  if (GUIDE_DATES[path]) return GUIDE_DATES[path];
  if (path.startsWith("/guides/dmarc-spf-dkim-")) return "2027-01-02";
  return GUIDES_UPDATED_ISO;
}

export const DMARC_TOOLS_UPDATED_ISO = "2027-01-02";
