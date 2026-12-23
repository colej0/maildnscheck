import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { appUrl } from "@/lib/env";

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
    url: appUrl(),
    siteName: "MailDNSCheck",
    type: "website",
  },
  twitter: {
    card: "summary",
    title,
    description,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
