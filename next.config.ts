import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@prisma/client", "bcryptjs", "@domaincanary/dmarc-rua"],
  poweredByHeader: false,
  async redirects() {
    return [
      {
        source: "/compare/deliverguard-vs-:slug",
        destination: "/compare/maildnscheck-vs-:slug",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
