import type { Metadata } from "next";
import { headers } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { appUrl } from "@/lib/env";
import { structuredDataForPath } from "@/lib/structured-data";
import { getRenderPath, isDynamicRoute } from "@/lib/render-path";
import { readSession } from "@/lib/auth";
import { SessionProvider } from "@/components/session-context";
import { socialImage } from "@/lib/social";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const title = "MailDNSCheck — SPF, DKIM & DMARC Checker";
const description = "Free email deliverability grader plus 24/7 multi-domain DMARC, SPF, DKIM, blacklist, and SSL monitoring.";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl()),
  applicationName: "MailDNSCheck",
  title: {
    default: title,
    template: "%s · MailDNSCheck",
  },
  description,
  openGraph: {
    title,
    description,
    siteName: "MailDNSCheck",
    type: "website",
    images: [socialImage()],
  },
  twitter: {
    card: "summary_large_image",
    images: [socialImage()],
    title,
    description,
  },
};

// Refresh public content periodically while serving cached HTML between renders.
export const revalidate = 3600;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const rendered = getRenderPath();
  const dynamicPage = isDynamicRoute(rendered.route);
  let pathname = rendered.path;
  let loggedIn = false;
  if (dynamicPage) {
    pathname = (await headers()).get("x-mdc-pathname");
    loggedIn = Boolean(await readSession());
  }
  const jsonLd = structuredDataForPath(pathname);
  return (
    <html lang="en">
      <head>
        {jsonLd ? (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
          />
        ) : null}
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <SessionProvider initialLoggedIn={loggedIn} serverRendered={dynamicPage}>
          <a href="#main-content" className="skip-link">Skip to content</a>
          <SiteHeader />
          <main id="main-content" tabIndex={-1}>{children}</main>
          <SiteFooter />
        </SessionProvider>
      </body>
    </html>
  );
}
