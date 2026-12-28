import type { MetadataRoute } from "next";
import { allSeoPaths } from "@/lib/seo";
import { appUrl } from "@/lib/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = appUrl();
  const staticPaths = [
    "/",
    "/pricing",
    "/support",
    "/privacy",
    "/terms",
    "/login",
    "/signup",
    "/guides",
    "/errors",
    "/compare",
    "/guides/google-workspace-dmarc",
    "/guides/microsoft-365-dmarc",
    "/guides/shopify-email-dmarc",
    "/guides/fix-spf-permerror",
    "/guides/dmarc-quarantine-to-reject",
    "/tools/dmarc-checker",
    "/tools/spf-checker",
    "/tools/dkim-checker",
    "/tools/blacklist-checker",
    "/spf-checker",
    "/dmarc-checker",
    "/dkim-checker",
    "/blacklist-checker",
    "/spf-generator",
    "/dmarc-generator",
    "/for/agencies",
    "/vs/mxtoolbox",
    "/vs/easydmarc",
    "/vs/dmarcian",
  ];
  return [...staticPaths, ...allSeoPaths()].map((path) => ({
    url: `${base}${path}`,
    changeFrequency: path === "/" ? "daily" : "weekly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
