import { getCompare, getError, getGuide } from "@/lib/seo";
import { PLANS } from "@/lib/plans";
import { DEFAULT_APP_URL, SUPPORT_EMAIL, appUrl } from "@/lib/env";
import {
  agenciesFaqs,
  blacklistCheckerFaqs,
  dkimCheckerFaqs,
  dmarcCheckerFaqs,
  dmarcGeneratorFaqs,
  spfCheckerFaqs,
  spfGeneratorFaqs,
} from "@/content/faqs";
import {
  dmarcQuarantineGuide,
  fixSpfPermerrorGuide,
  googleWorkspaceGuide,
  microsoft365Guide,
  shopifyGuide,
} from "@/content/fix-guides";
import { dmarcianVs, easyDmarcVs, mxtoolboxVs } from "@/content/vs-pages";
import type { FixGuideContent } from "@/components/fix-guide";
import type { Faq } from "@/components/seo-landing";
import type { VsPage } from "@/components/vs-landing";
import { DMARC_TOOLS_UPDATED_ISO, guideUpdated } from "@/lib/site-dates";
import { pricingFaqs } from "@/content/pricing-faqs";

type Json = Record<string, unknown>;

/** Canonical site origin for schema URLs. Always absolute. */
function base() {
  const url = appUrl();
  return /^https?:\/\//.test(url) ? url : DEFAULT_APP_URL;
}

export function absoluteUrl(path: string) {
  if (/^https?:\/\//.test(path)) return path;
  const b = base();
  if (path === "/" || path === "") return `${b}/`;
  return `${b}${path.startsWith("/") ? "" : "/"}${path}`;
}

const ORG_ID = () => `${base()}/#organization`;
const SITE_ID = () => `${base()}/#website`;

function organization(): Json {
  return {
    "@type": "Organization",
    "@id": ORG_ID(),
    name: "MailDNSCheck",
    url: `${base()}/`,
    logo: absoluteUrl("/logo.png"),
    description:
      "MailDNSCheck is a free email deliverability grader and multi-domain DMARC, SPF, DKIM, blacklist, and SSL monitor, built by an independent developer.",
    email: SUPPORT_EMAIL,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: SUPPORT_EMAIL,
      url: absoluteUrl("/contact"),
    },
  };
}

function website(): Json {
  return {
    "@type": "WebSite",
    "@id": SITE_ID(),
    name: "MailDNSCheck",
    url: `${base()}/`,
    publisher: { "@id": ORG_ID() },
  };
}

function faqJsonLd(faqs: Faq[]): Json {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };
}

function webApp(name: string, path: string): Json {
  return {
    "@type": "WebApplication",
    name,
    url: absoluteUrl(path),
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };
}

function breadcrumb(items: Array<[string, string]>): Json {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"], ...items].map(([name, path], index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: absoluteUrl(path),
    })),
  };
}

const FIX_GUIDES: Record<string, FixGuideContent> = {
  "/guides/google-workspace-dmarc": googleWorkspaceGuide,
  "/guides/microsoft-365-dmarc": microsoft365Guide,
  "/guides/shopify-email-dmarc": shopifyGuide,
  "/guides/fix-spf-permerror": fixSpfPermerrorGuide,
  "/guides/dmarc-quarantine-to-reject": dmarcQuarantineGuide,
};

const VS_PAGES: Record<string, VsPage> = {
  "/vs/easydmarc": easyDmarcVs,
  "/vs/mxtoolbox": mxtoolboxVs,
  "/vs/dmarcian": dmarcianVs,
};

const TOOL_PAGES: Record<string, { name: string; faqs: Faq[]; crumb: string }> = {
  "/spf-checker": { name: "Free SPF Record Checker & 10-Lookup Validator", faqs: spfCheckerFaqs, crumb: "SPF checker" },
  "/dmarc-checker": { name: "Free DMARC Record Checker & Policy Analyzer", faqs: dmarcCheckerFaqs, crumb: "DMARC checker" },
  "/dkim-checker": { name: "Free DKIM Record Lookup & Selector Checker", faqs: dkimCheckerFaqs, crumb: "DKIM checker" },
  "/blacklist-checker": { name: "Free Domain & Mail Server Blacklist Checker", faqs: blacklistCheckerFaqs, crumb: "Blacklist checker" },
  "/spf-generator": { name: "SPF Record Generator", faqs: spfGeneratorFaqs, crumb: "SPF record generator" },
  "/dmarc-generator": { name: "DMARC Record Generator", faqs: dmarcGeneratorFaqs, crumb: "DMARC record generator" },
};

const SIMPLE_PAGES: Record<string, string> = {
  "/pricing": "Pricing",
  "/guides": "Setup guides",
  "/errors": "Bounce and authentication fixes",
  "/compare": "Comparisons",
  "/support": "Support & Contact",
  "/about": "About",
  "/contact": "Contact",
  "/privacy": "Privacy Policy",
  "/terms": "Terms of Service",
  "/login": "Log in",
  "/signup": "Sign up",
};

function pricingOffers(): Json {
  const offers: Json[] = [];
  for (const plan of PLANS) {
    if (plan.id === "FREE") {
      offers.push({
        "@type": "Offer",
        name: "Free",
        price: "0",
        priceCurrency: "USD",
        url: absoluteUrl("/pricing"),
        description: `${plan.domains} monitored domain`,
      });
      continue;
    }
    offers.push({
      "@type": "Offer",
      name: `${plan.name} (monthly)`,
      price: String(plan.monthly),
      priceCurrency: "USD",
      url: absoluteUrl("/pricing"),
      description: `${plan.domains} domains, billed monthly`,
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: String(plan.monthly),
        priceCurrency: "USD",
        billingDuration: "P1M",
        unitText: "month",
      },
    });
    offers.push({
      "@type": "Offer",
      name: `${plan.name} (annual)`,
      price: String(plan.annualTotal),
      priceCurrency: "USD",
      url: absoluteUrl("/pricing"),
      description: `${plan.domains} domains, billed annually`,
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: String(plan.annualTotal),
        priceCurrency: "USD",
        billingDuration: "P1Y",
        unitText: "year",
      },
    });
  }
  return {
    "@type": "SoftwareApplication",
    name: "MailDNSCheck",
    url: absoluteUrl("/pricing"),
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    publisher: { "@id": ORG_ID() },
    offers,
  };
}

function fixGuideNodes(guide: FixGuideContent): Json[] {
  return [
    {
      "@type": "HowTo",
      name: guide.title,
      url: absoluteUrl(guide.path),
      dateModified: guideUpdated(guide.path),
      step: guide.steps.map((step, index) => ({
        "@type": "HowToStep",
        position: index + 1,
        name: step.title,
        text: step.body,
      })),
    },
    faqJsonLd(guide.faqs),
  ];
}

/**
 * Returns the JSON-LD graph for a pathname, rendered in <head> by the root layout.
 * Unknown paths (including 404s) get no structured data.
 */
export function structuredDataForPath(rawPath: string | null | undefined): Json | null {
  if (!rawPath) return null;
  let path = rawPath.split("?")[0];
  try {
    path = decodeURIComponent(path);
  } catch {
    // keep raw path
  }
  if (path.length > 1) path = path.replace(/\/+$/, "");

  const graph: Json[] = [];

  if (path === "/") {
    graph.push(organization(), website(), {
      "@type": "SoftwareApplication",
      name: "MailDNSCheck",
      url: `${base()}/`,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      publisher: { "@id": ORG_ID() },
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: "Multi-domain email deliverability, DMARC, and DNS health monitor.",
    });
  } else if (path === "/pricing") {
    graph.push(pricingOffers(), faqJsonLd(pricingFaqs), breadcrumb([["Pricing", "/pricing"]]));
  } else if (TOOL_PAGES[path]) {
    const tool = TOOL_PAGES[path];
    graph.push(path === "/dmarc-checker" || path === "/dmarc-generator" ? { ...webApp(tool.name, path), dateModified: DMARC_TOOLS_UPDATED_ISO } : webApp(tool.name, path), faqJsonLd(tool.faqs), breadcrumb([[tool.crumb, path]]));
  } else if (FIX_GUIDES[path]) {
    const guide = FIX_GUIDES[path];
    graph.push(...fixGuideNodes(guide), breadcrumb([["Guides", "/guides"], [guide.title, path]]));
  } else if (VS_PAGES[path]) {
    const page = VS_PAGES[path];
    graph.push(
      { "@type": "WebPage", name: page.h1, url: absoluteUrl(path) },
      faqJsonLd(page.faqs),
      breadcrumb([["Comparisons", "/compare"], [page.h1, path]]),
    );
  } else if (path === "/for/agencies") {
    graph.push(faqJsonLd(agenciesFaqs), breadcrumb([["For agencies & MSPs", path]]));
  } else if (path.startsWith("/guides/")) {
    const guide = getGuide(path.slice("/guides/".length));
    if (!guide) return null;
    graph.push(
      {
        "@type": "HowTo",
        name: guide.title,
        url: absoluteUrl(path),
        dateModified: guideUpdated(path),
        step: guide.steps.map((text, index) => ({ "@type": "HowToStep", position: index + 1, text })),
      },
      faqJsonLd(guide.faqs),
      breadcrumb([["Guides", "/guides"], [guide.title, path]]),
    );
  } else if (path.startsWith("/errors/")) {
    const page = getError(path.slice("/errors/".length));
    if (!page) return null;
    graph.push(faqJsonLd(page.faqs), breadcrumb([["Bounce fixes", "/errors"], [page.title, path]]));
  } else if (path.startsWith("/compare/")) {
    const page = getCompare(path.slice("/compare/".length));
    if (!page) return null;
    graph.push(faqJsonLd(page.faqs), breadcrumb([["Comparisons", "/compare"], [page.title, path]]));
  } else if (SIMPLE_PAGES[path]) {
    graph.push(breadcrumb([[SIMPLE_PAGES[path], path]]));
    if (path === "/about" || path === "/contact") graph.push(organization());
  } else {
    return null;
  }

  return { "@context": "https://schema.org", "@graph": graph };
}
