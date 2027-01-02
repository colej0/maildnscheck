import path from "node:path";
import type { NextConfig } from "next";
import { buildCsp } from "./src/lib/csp";
import { LEGACY_REDIRECTS } from "./src/lib/legacy-redirects";

const nextConfig: NextConfig = {
  webpack(config, { dev, isServer }) {
    // Runs for every Next.js build, including hosts that call next build directly.
    // Next.js 15 targets modern browsers, which already provide these APIs.
    // Leave Next's separate nomodule polyfill bundle unchanged.
    if (!dev && !isServer) {
      config.module.rules.push({
        test: /next[\\/]dist[\\/]build[\\/]polyfills[\\/]polyfill-module\.js$/,
        enforce: "post",
        use: [path.join(process.cwd(), "scripts", "empty-polyfill-loader.cjs")],
      });
    }
    return config;
  },
  serverExternalPackages: ["@prisma/client", "bcryptjs", "@domaincanary/dmarc-rua"],
  poweredByHeader: false,
  // Put metadata in <head> for browsers, Googlebot, and social scrapers alike.
  htmlLimitedBots: /.*/,
  // Handle trailing slashes below so legacy URLs redirect directly to their final URL.
  skipTrailingSlashRedirect: true,
  experimental: {
    // Inline the small shared stylesheet to avoid a render-blocking CSS request.
    inlineCss: true,
  },
  async redirects() {
    const moved: Array<[string, string]> = Object.entries(LEGACY_REDIRECTS);
    moved.push(["/compare/deliverguard-vs-:slug", "/compare/maildnscheck-vs-:slug"]);
    return [
      ...moved.flatMap(([source, destination]) => [
        { source, destination, statusCode: 301 },
        { source: source + "/", destination, statusCode: 301 },
      ]),
      { source: "/:path+/", destination: "/:path+", statusCode: 308 },
    ];
  },
  async headers() {
    const common = [
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ];
    return [
      { source: "/:path*", headers: common },
      {
        // API routes are excluded from page middleware.
        source: "/api/:path*",
        headers: [{ key: "Content-Security-Policy", value: buildCsp("'none'") }],
      },
    ];
  },
};

export default nextConfig;
