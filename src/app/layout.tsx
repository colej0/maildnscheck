import type { Metadata } from "next";
import { headers } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { appUrl } from "@/lib/env";
import { structuredDataForPath } from "@/lib/structured-data";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const title = "MailDNSCheck — DMARC, SPF, DKIM & DNS Health Monitor";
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
  },
  twitter: {
    card: "summary",
    title,
    description,
  },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const pathname = (await headers()).get("x-mdc-pathname");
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
        <a href="#main-content" className="skip-link">Skip to content</a>
        <SiteHeader />
        <main id="main-content" tabIndex={-1}>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
