/**
 * Public pricing pages used for competitor claims, re-checked December 31, 2026.
 * Pages without a reachable public price list are omitted, and those comparison
 * pages say pricing was not verified instead of quoting a figure.
 */
export const COMPETITOR_PRICES_CHECKED = "December 31, 2026";

export const COMPETITOR_SOURCES: Record<string, string> = {
  "maildnscheck-vs-dmarcian": "https://dmarcian.com/pricing/",
  "maildnscheck-vs-powerdmarc": "https://powerdmarc.com/power-dmarc-pricing-policy/",
  "maildnscheck-vs-glockapps": "https://www.glockapps.com/pricing/",
  "maildnscheck-vs-postmark-dmarc": "https://dmarc.postmarkapp.com/",
  "maildnscheck-vs-uriports": "https://www.uriports.com/pricing",
};
