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
    "/tools/dmarc-checker",
    "/tools/spf-checker",
    "/tools/dkim-checker",
    "/tools/blacklist-checker",
  ];
  return [...staticPaths, ...allSeoPaths()].map((path) => ({
    url: `${base}${path}`,
    changeFrequency: path === "/" ? "daily" : "weekly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
