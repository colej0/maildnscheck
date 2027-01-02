export const COMPARE_CHECKED = "Jan 2, 2027";

export type SourceLink = { label: string; url: string };
export type VerifiedComparison = {
  price: string;
  limit: string;
  intro: string;
  pricingVerified: boolean;
  source: string;
  rows: Array<{ label: string; us: string; them: string; source: string }>;
};

export const VERIFIED_COMPARISONS: Record<string, VerifiedComparison> = {
  "maildnscheck-vs-powerdmarc": {
    "price": "Basic from $8/mo (annual)",
    "limit": "5 active domains",
    "intro": "PowerDMARC prices its Basic plan by the number of DMARC-compliant emails processed each month.",
    "pricingVerified": true,
    "source": "https://powerdmarc.com/power-dmarc-pricing-policy/",
    "rows": [
      {
        "label": "Entry paid plan",
        "us": "$29/mo for 10 domains",
        "them": "Basic: $8/mo when billed annually (promotional $6.42 also shown), or $15/mo billed monthly; 5 active domains and 50,000 DMARC-compliant emails/month",
        "source": "https://powerdmarc.com/power-dmarc-pricing-policy/"
      },
      {
        "label": "Free live grader",
        "us": "Unlimited ad-hoc checks",
        "them": "PowerDMARC lists a DMARC Record Checker tool",
        "source": "https://powerdmarc.com/dmarc-record-checker/"
      },
      {
        "label": "DMARC RUA reports",
        "us": "Included from Starter",
        "them": "DMARC aggregate (RUA) report processing included in Basic",
        "source": "https://powerdmarc.com/power-dmarc-pricing-policy/"
      },
      {
        "label": "Blacklist + SSL checks",
        "us": "Included on every plan",
        "them": "Lists SSL certificate and blacklist checker tools; IP/domain reputation monitoring is on Enterprise, not Basic",
        "source": "https://powerdmarc.com/power-dmarc-pricing-policy/"
      },
      {
        "label": "Cancellation",
        "us": "Self-serve Stripe portal",
        "them": "Cancel with 30 days' written notice to PowerDMARC",
        "source": "https://powerdmarc.com/terms-and-conditions/"
      }
    ]
  },
  "maildnscheck-vs-valimail": {
    "price": "Enforce: contact for pricing",
    "limit": "Free Monitor plan",
    "intro": "Valimail offers a free Monitor product and quotes its paid Enforce plans on request.",
    "pricingVerified": true,
    "source": "https://www.valimail.com/pricing/",
    "rows": [
      {
        "label": "Entry paid plan",
        "us": "$29/mo for 10 domains",
        "them": "Monitor is free to sign up for; Enforce Starter, Premium, and Enterprise: no public pricing; sales quote required (checked Jan 2, 2027)",
        "source": "https://www.valimail.com/pricing/"
      },
      {
        "label": "Free live grader",
        "us": "Unlimited ad-hoc checks",
        "them": "Valimail lists Domain Checker, DKIM Checker, SPF Record Validator, and DMARC Report Analyzer tools",
        "source": "https://www.valimail.com/domain-checker/"
      },
      {
        "label": "DMARC RUA reports",
        "us": "Included from Starter",
        "them": "Free Monitor provides visibility into sending services; paid Enforce tiers add continuous protection reporting",
        "source": "https://www.valimail.com/pricing/"
      },
      {
        "label": "Blacklist + SSL checks",
        "us": "Included on every plan",
        "them": "The checked pricing page does not specify blacklist or SSL monitoring for any plan",
        "source": "https://www.valimail.com/pricing/"
      },
      {
        "label": "Cancellation",
        "us": "Self-serve Stripe portal",
        "them": "Could not verify cancellation steps in the terms page checked Jan 2, 2027",
        "source": "https://www.valimail.com/legal/terms-conditions/"
      }
    ]
  },
  "maildnscheck-vs-glockapps": {
    "price": "Essential $708/year",
    "limit": "Unlimited DMARC domains",
    "intro": "GlockApps bundles DMARC analytics, spam testing, and uptime monitoring, with limits based on message and test volume.",
    "pricingVerified": true,
    "source": "https://www.glockapps.com/pricing/",
    "rows": [
      {
        "label": "Entry paid plan",
        "us": "$29/mo for 10 domains",
        "them": "Essential: $59/mo, paid annually ($708/year); unlimited DMARC domains and 600,000 DMARC messages",
        "source": "https://www.glockapps.com/pricing/"
      },
      {
        "label": "Free live grader",
        "us": "Unlimited ad-hoc checks",
        "them": "Free DMARC checker tool is available",
        "source": "https://www.glockapps.com/dmarc-record-checker/"
      },
      {
        "label": "DMARC RUA reports",
        "us": "Included from Starter",
        "them": "Free plan includes 10,000 DMARC messages; Essential includes 600,000",
        "source": "https://www.glockapps.com/pricing/"
      },
      {
        "label": "Blacklist + SSL checks",
        "us": "Included on every plan",
        "them": "IP reputation monitors: 1 on Free and 10 on Essential; SSL monitoring is not specified on the pricing page",
        "source": "https://www.glockapps.com/pricing/"
      },
      {
        "label": "Cancellation",
        "us": "Self-serve Stripe portal",
        "them": "Cancel in your GlockApps account at any time; access continues to the end of the billing cycle",
        "source": "https://www.glockapps.com/legal-notices/"
      }
    ]
  },
  "maildnscheck-vs-postmark-dmarc": {
    "price": "$14/mo per domain",
    "limit": "14-day free trial",
    "intro": "Postmark offers free weekly DMARC email reports and a paid dashboard priced per domain.",
    "pricingVerified": true,
    "source": "https://dmarc.postmarkapp.com/",
    "rows": [
      {
        "label": "Entry paid plan",
        "us": "$29/mo for 10 domains",
        "them": "Premium DMARC Digests: $14/mo per domain, with a 14-day free trial",
        "source": "https://dmarc.postmarkapp.com/"
      },
      {
        "label": "Free live grader",
        "us": "Unlimited ad-hoc checks",
        "them": "The pricing page offers free weekly DMARC monitoring by email; it does not list a live domain grader",
        "source": "https://dmarc.postmarkapp.com/"
      },
      {
        "label": "DMARC RUA reports",
        "us": "Included from Starter",
        "them": "Free weekly email digest: top 10 mail sources and 7 days of history; paid plan: all mail sources and 60 days",
        "source": "https://dmarc.postmarkapp.com/"
      },
      {
        "label": "Blacklist + SSL checks",
        "us": "Included on every plan",
        "them": "The pricing page does not list blacklist or SSL checks for either plan",
        "source": "https://dmarc.postmarkapp.com/"
      },
      {
        "label": "Cancellation",
        "us": "Self-serve Stripe portal",
        "them": "Cancel anytime, according to Postmark's DMARC page",
        "source": "https://dmarc.postmarkapp.com/"
      }
    ]
  },
  "maildnscheck-vs-dmarc-analyzer": {
    "price": "Get a quote from Mimecast",
    "limit": "14-day free trial",
    "intro": "Mimecast provides its DMARC Analyzer pricing on request.",
    "pricingVerified": true,
    "source": "https://www.mimecast.com/products/dmarc-analyzer/",
    "rows": [
      {
        "label": "Entry paid plan",
        "us": "$29/mo for 10 domains",
        "them": "No public pricing; quote required from Mimecast (checked Jan 2, 2027). 14-day free trial offered",
        "source": "https://www.mimecast.com/products/dmarc-analyzer/"
      },
      {
        "label": "Free live grader",
        "us": "Unlimited ad-hoc checks",
        "them": "Free DMARC, DKIM, SPF, and BIMI record checkers",
        "source": "https://www.mimecast.com/products/dmarc-analyzer/"
      },
      {
        "label": "DMARC RUA reports",
        "us": "Included from Starter",
        "them": "Includes advanced reporting and active DMARC monitoring; pricing for these features requires a quote",
        "source": "https://www.mimecast.com/products/dmarc-analyzer/"
      },
      {
        "label": "Blacklist + SSL checks",
        "us": "Included on every plan",
        "them": "The DMARC Analyzer product page does not specify blacklist or SSL certificate checks",
        "source": "https://www.mimecast.com/products/dmarc-analyzer/"
      },
      {
        "label": "Cancellation",
        "us": "Self-serve Stripe portal",
        "them": "Cancellation terms are not stated on the DMARC Analyzer product page checked Jan 2, 2027",
        "source": "https://www.mimecast.com/products/dmarc-analyzer/"
      }
    ]
  },
  "maildnscheck-vs-fraudmarc": {
    "price": "Standard $21/domain/mo",
    "limit": "Billed annually",
    "intro": "Fraudmarc charges per domain for its Standard DMARC plan and offers an open-source Community Edition.",
    "pricingVerified": true,
    "source": "https://fraudmarc.com/dmarc-report-analysis",
    "rows": [
      {
        "label": "Entry paid plan",
        "us": "$29/mo for 10 domains",
        "them": "Standard DMARC: $21 per domain per month, billed annually; 30-day report history",
        "source": "https://fraudmarc.com/dmarc-report-analysis"
      },
      {
        "label": "Free live grader",
        "us": "Unlimited ad-hoc checks",
        "them": "Online DMARC policy checker and SPF record checker",
        "source": "https://fraudmarc.com/dmarc-check"
      },
      {
        "label": "DMARC RUA reports",
        "us": "Included from Starter",
        "them": "Standard includes aggregate and forensic DMARC report analysis with 30-day history; Community Edition is available on GitHub",
        "source": "https://fraudmarc.com/dmarc-report-analysis"
      },
      {
        "label": "Blacklist + SSL checks",
        "us": "Included on every plan",
        "them": "The DMARC reporting page does not specify blacklist or SSL certificate checks",
        "source": "https://fraudmarc.com/dmarc-report-analysis"
      },
      {
        "label": "Cancellation",
        "us": "Self-serve Stripe portal",
        "them": "No customer cancellation procedure is stated in the terms checked Jan 2, 2027",
        "source": "https://fraudmarc.com/terms-of-service"
      }
    ]
  },
  "maildnscheck-vs-ondmarc": {
    "price": "Express from $9/mo",
    "limit": "Up to 4 domains",
    "intro": "Red Sift OnDMARC groups plans by domain count, email volume, and support level.",
    "pricingVerified": true,
    "source": "https://redsift.com/pulse-platform/ondmarc/pricing",
    "rows": [
      {
        "label": "Entry paid plan",
        "us": "$29/mo for 10 domains",
        "them": "Express: starting at $9/mo, billed annually; up to 4 domains and 1 million monthly emails",
        "source": "https://redsift.com/pulse-platform/ondmarc/pricing"
      },
      {
        "label": "Free live grader",
        "us": "Unlimited ad-hoc checks",
        "them": "Free Red Sift Investigate check sends a real email to test DMARC, SPF, DKIM, BIMI, MTA-STS, and TLS",
        "source": "https://redsift.com/tools/investigate"
      },
      {
        "label": "DMARC RUA reports",
        "us": "Included from Starter",
        "them": "OnDMARC pricing lists dynamic DMARC services and forensic reporting; reports start within 24 hours during the trial",
        "source": "https://redsift.com/pulse-platform/ondmarc/pricing"
      },
      {
        "label": "Blacklist + SSL checks",
        "us": "Included on every plan",
        "them": "Blacklist and SSL checks are not listed among OnDMARC's pricing features; Red Sift lists Certificates as a separate product",
        "source": "https://redsift.com/pulse-platform/ondmarc/pricing"
      },
      {
        "label": "Cancellation",
        "us": "Self-serve Stripe portal",
        "them": "General terms refer to a subscription term defined by the order; no self-serve cancellation steps stated there (checked Jan 2, 2027)",
        "source": "https://redsift.com/legal/terms_sep2026"
      }
    ]
  },
  "maildnscheck-vs-uriports": {
    "price": "Pebble USD 7/mo",
    "limit": "5 domains",
    "intro": "URIports plans are limited by report volume and number of domains.",
    "pricingVerified": true,
    "source": "https://www.uriports.com/pricing",
    "rows": [
      {
        "label": "Entry paid plan",
        "us": "$29/mo for 10 domains",
        "them": "Pebble: USD 7/mo billed monthly, or USD 72/year; 5 domains. Personal Sand plan: USD 15/year for 3 domains",
        "source": "https://www.uriports.com/pricing"
      },
      {
        "label": "Free live grader",
        "us": "Unlimited ad-hoc checks",
        "them": "DMARC, SPF, DKIM, MX, and other online validators listed in URIports' tools menu",
        "source": "https://www.uriports.com/tools/dmarc-validator"
      },
      {
        "label": "DMARC RUA reports",
        "us": "Included from Starter",
        "them": "All subscriptions include all report types; free one-month trial with no payment details required",
        "source": "https://www.uriports.com/pricing"
      },
      {
        "label": "Blacklist + SSL checks",
        "us": "Included on every plan",
        "them": "Certificate monitoring starts with Stone (USD 33/mo billed monthly); Pebble lists DNS monitoring",
        "source": "https://www.uriports.com/pricing"
      },
      {
        "label": "Cancellation",
        "us": "Self-serve Stripe portal",
        "them": "Cancel at any time; subscription remains active until the end of the current period",
        "source": "https://www.uriports.com/pricing"
      }
    ]
  },
  "maildnscheck-vs-dmarcadvisor": {
    "price": "Pricing could not be verified",
    "limit": "Checked Jan 2, 2027",
    "intro": "DMARC Advisor redirected our pricing check to a regional notice for Europe and Africa.",
    "pricingVerified": false,
    "source": "https://dmarcadvisor.com/pricing/",
    "rows": [
      {
        "label": "Entry paid plan",
        "us": "$29/mo for 10 domains",
        "them": "Pricing could not be verified on Jan 2, 2027: the pricing page redirected to a notice saying the service covers Europe and Africa",
        "source": "https://dmarcadvisor.com/pricing/"
      },
      {
        "label": "Free live grader",
        "us": "Unlimited ad-hoc checks",
        "them": "Could not verify an online checker; DMARC Advisor showed a regional notice (checked Jan 2, 2027)",
        "source": "https://dmarcadvisor.com/pricing/"
      },
      {
        "label": "DMARC RUA reports",
        "us": "Included from Starter",
        "them": "Could not verify DMARC report plans; DMARC Advisor showed a regional notice (checked Jan 2, 2027)",
        "source": "https://dmarcadvisor.com/pricing/"
      },
      {
        "label": "Blacklist + SSL checks",
        "us": "Included on every plan",
        "them": "Could not verify blacklist or SSL checks; DMARC Advisor showed a regional notice (checked Jan 2, 2027)",
        "source": "https://dmarcadvisor.com/pricing/"
      },
      {
        "label": "Cancellation",
        "us": "Self-serve Stripe portal",
        "them": "Could not verify cancellation terms; DMARC Advisor showed a regional notice (checked Jan 2, 2027)",
        "source": "https://dmarcadvisor.com/pricing/"
      }
    ]
  },
};
