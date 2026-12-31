import type { MetadataRoute } from "next";
import { allSeoPaths } from "@/lib/seo";
import { appUrl } from "@/lib/env";

// Content last-modified dates (YYYY-MM-DD), based on the last commit that changed
// each page's content. Update a page's date when its content changes.
const STATIC_PATHS: Array<[path: string, lastModified: string, priority: number]> = [
  ["/", "2026-12-31", 1],
  ["/pricing", "2026-12-30", 0.8],
  ["/support", "2026-12-27", 0.5],
  ["/about", "2026-12-31", 0.5],
  ["/contact", "2026-12-31", 0.5],
  ["/privacy", "2026-12-22", 0.3],
  ["/terms", "2026-12-22", 0.3],
  ["/guides", "2026-12-31", 0.7],
  ["/errors", "2026-12-31", 0.7],
  ["/compare", "2026-12-31", 0.7],
  ["/guides/google-workspace-dmarc", "2026-12-31", 0.7],
  ["/guides/microsoft-365-dmarc", "2026-12-31", 0.7],
  ["/guides/shopify-email-dmarc", "2026-12-31", 0.7],
  ["/guides/fix-spf-permerror", "2026-12-31", 0.7],
  ["/guides/dmarc-quarantine-to-reject", "2026-12-31", 0.7],
  ["/spf-checker", "2026-12-31", 0.8],
  ["/dmarc-checker", "2026-12-31", 0.8],
  ["/dkim-checker", "2026-12-31", 0.8],
  ["/blacklist-checker", "2026-12-31", 0.8],
  ["/spf-generator", "2026-12-23", 0.8],
  ["/dmarc-generator", "2026-12-23", 0.8],
  ["/for/agencies", "2026-12-27", 0.7],
  ["/vs/mxtoolbox", "2026-12-31", 0.7],
  ["/vs/easydmarc", "2026-12-31", 0.7],
  ["/vs/dmarcian", "2026-12-31", 0.7],
];

const PROGRAMMATIC_LAST_MODIFIED = "2026-12-22";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = appUrl().replace(/\/$/, "");
  const url = (path: string) => (path === "/" ? `${base}/` : `${base}${path}`);
  return [
    ...STATIC_PATHS.map(([path, lastModified, priority]) => ({
      url: url(path),
      lastModified,
      changeFrequency: (path === "/" ? "daily" : "weekly") as "daily" | "weekly",
      priority,
    })),
    ...allSeoPaths().map((path) => ({
      url: url(path),
      lastModified: PROGRAMMATIC_LAST_MODIFIED,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
