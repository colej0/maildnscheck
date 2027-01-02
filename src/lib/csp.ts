// Shared policy for cached pages (script hashes) and dynamic pages (nonces).
export function buildCsp(scriptSources: string): string {
  const dev = process.env.NODE_ENV === "development";
  return [
    "default-src 'self'",
    "script-src 'self' " + scriptSources + (dev ? " 'unsafe-eval'" : ""),
    "script-src-attr 'none'",
    "style-src 'self'",
    // React uses inline style attributes for score rings and status colors.
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'self' https://cloudflare-dns.com" + (dev ? " ws: wss:" : ""),
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' https://checkout.stripe.com https://billing.stripe.com",
    "frame-ancestors 'self'",
    "frame-src 'self'",
  ].join("; ") + (dev ? "" : "; upgrade-insecure-requests");
}
