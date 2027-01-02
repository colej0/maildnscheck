export const LEGACY_REDIRECTS: Record<string, string> = {
  "/tools/spf-checker": "/spf-checker",
  "/tools/dmarc-checker": "/dmarc-checker",
  "/tools/dkim-checker": "/dkim-checker",
  "/tools/blacklist-checker": "/blacklist-checker",
  "/guides/dmarc-spf-dkim-google-workspace": "/guides/google-workspace-dmarc",
  "/guides/dmarc-spf-dkim-microsoft-365": "/guides/microsoft-365-dmarc",
  "/guides/dmarc-spf-dkim-shopify": "/guides/shopify-email-dmarc",
  "/compare/maildnscheck-vs-easydmarc": "/vs/easydmarc",
  "/compare/maildnscheck-vs-mxtoolbox": "/vs/mxtoolbox",
  "/compare/maildnscheck-vs-dmarcian": "/vs/dmarcian",
  "/compare/deliverguard-vs-easydmarc": "/vs/easydmarc",
  "/compare/deliverguard-vs-mxtoolbox": "/vs/mxtoolbox",
  "/compare/deliverguard-vs-dmarcian": "/vs/dmarcian",
};

export function legacyRedirect(pathname: string): string | null {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "") || "/" : pathname;
  if (Object.prototype.hasOwnProperty.call(LEGACY_REDIRECTS, normalized)) {
    return LEGACY_REDIRECTS[normalized];
  }
  const match = normalized.match(/^\/compare\/deliverguard-vs-([^/]+)$/);
  if (match) return "/compare/maildnscheck-vs-" + match[1];
  return null;
}
