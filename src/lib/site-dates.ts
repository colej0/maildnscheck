/** Date the setup guides were last reviewed/updated. Guide pages, schema, and sitemap share it. */
export const GUIDES_UPDATED_ISO = "2026-12-31";
export const GUIDES_UPDATED_LABEL = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
}).format(new Date(GUIDES_UPDATED_ISO + "T00:00:00Z"));

export function guideUpdated(path: string): string | undefined {
  return path.startsWith("/guides/") ? GUIDES_UPDATED_ISO : undefined;
}
