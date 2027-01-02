/**
 * Programmatic SEO pages that were merged into a stronger page and now 301 there
 * (see redirects() in next.config.ts). They are excluded from the sitemap and
 * from index links so internal links point straight at the kept URL.
 */
export const MERGED_GUIDE_PATHS: Record<string, string> = {
  "dmarc-spf-dkim-google-workspace": "/guides/google-workspace-dmarc",
  "dmarc-spf-dkim-microsoft-365": "/guides/microsoft-365-dmarc",
  "dmarc-spf-dkim-shopify": "/guides/shopify-email-dmarc",
};

export const MERGED_COMPARE_PATHS: Record<string, string> = {
  "maildnscheck-vs-easydmarc": "/vs/easydmarc",
  "maildnscheck-vs-mxtoolbox": "/vs/mxtoolbox",
  "maildnscheck-vs-dmarcian": "/vs/dmarcian",
};

export function guideHref(slug: string) {
  return MERGED_GUIDE_PATHS[slug] ?? `/guides/${slug}`;
}

export function compareHref(slug: string) {
  return MERGED_COMPARE_PATHS[slug] ?? `/compare/${slug}`;
}
