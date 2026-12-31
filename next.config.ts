import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@prisma/client", "bcryptjs", "@domaincanary/dmarc-rua"],
  poweredByHeader: false,
  // Next.js streams metadata into <body> for user agents that execute JavaScript and
  // only serves it in <head> to "HTML-limited" bots. Treat every user agent as
  // HTML-limited so title, description, canonical, and OG/Twitter tags are in <head>
  // for browsers, Googlebot, and social scrapers alike.
  htmlLimitedBots: /.*/, 
  async redirects() {
    const moved: Array<[string, string]> = [
      // Duplicate checker pages -> full checker pages
      ["/tools/spf-checker", "/spf-checker"],
      ["/tools/dmarc-checker", "/dmarc-checker"],
      ["/tools/dkim-checker", "/dkim-checker"],
      ["/tools/blacklist-checker", "/blacklist-checker"],
      // Overlapping platform guides -> detailed guides
      ["/guides/dmarc-spf-dkim-google-workspace", "/guides/google-workspace-dmarc"],
      ["/guides/dmarc-spf-dkim-microsoft-365", "/guides/microsoft-365-dmarc"],
      ["/guides/dmarc-spf-dkim-shopify", "/guides/shopify-email-dmarc"],
      // Overlapping comparison pages -> detailed comparisons
      ["/compare/maildnscheck-vs-easydmarc", "/vs/easydmarc"],
      ["/compare/maildnscheck-vs-mxtoolbox", "/vs/mxtoolbox"],
      // Legacy brand URLs that pointed at the merged comparison pages
      ["/compare/deliverguard-vs-easydmarc", "/vs/easydmarc"],
      ["/compare/deliverguard-vs-mxtoolbox", "/vs/mxtoolbox"],
      ["/compare/deliverguard-vs-:slug", "/compare/maildnscheck-vs-:slug"],
    ];
    return moved.map(([source, destination]) => ({ source, destination, statusCode: 301 }));
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
