import { VsLanding, US_PRICING, type VsPage } from "@/components/vs-landing";
import { pageMetadata } from "@/components/seo-landing";

export const metadata = pageMetadata(
  "MailDNSCheck vs dmarcian",
  "Compare MailDNSCheck and dmarcian on pricing, domain limits, free domain checks, DNS change alerts, and white-label reports for agencies and MSPs.",
  "/vs/dmarcian",
);

const page: VsPage = {
  path: "/vs/dmarcian",
  competitor: "dmarcian",
  h1: "MailDNSCheck vs dmarcian",
  summary: "dmarcian is a DMARC management platform with plans based on active domains and DMARC-capable message volume, plus a free Personal plan for non-business use. MailDNSCheck offers flat-rate multi-domain monitoring of SPF, DMARC, DKIM, blacklists, and SSL, with a free grader that needs no login.",
  sourceUrl: "https://dmarcian.com/pricing/",
  sourceNote: "",
  rows: [
    ["Pricing model", US_PRICING, "Personal $0 (non-business use, up to 2 active domains); Basic $24/month billed monthly or $19.99/month billed yearly (up to 2 active domains); Plus $240/month billed monthly or $199/month billed yearly (up to 8); Enterprise $600/month billed monthly or $499/month billed yearly (up to 15)"],
    ["Free domain check without login", "Yes, live SPF, DMARC, DKIM, blacklist, and SSL grader", "dmarcian offers free DMARC tools; check its site for current options"],
    ["DMARC aggregate (RUA) reports", "Included from Starter", "DMARC report processing listed on its plans"],
    ["Forensic (RUF) report processing", "Not offered", "Listed on Basic, Plus, and Enterprise"],
    ["DNS change alerts", "Alerts when scheduled checks detect material DNS changes", "Alert Central listed on Basic, Plus, and Enterprise"],
    ["API access", "Listed on the MSP plan", "Listed on Enterprise"],
    ["White-label agency reports", "Shareable white-label reports on Agency and MSP", "Partner pricing available on request"],
  ],
  bestForThem: "You need forensic (RUF) report processing, or enterprise features such as SSO, which dmarcian lists on its higher plans.",
  bestForUs: "You monitor many domains and want a flat monthly price that covers more domains, plus white-label client reports.",
  faqs: [
    { q: "How many domains does each include?", a: "MailDNSCheck includes 10 domains on Starter ($29/mo), 50 on Agency ($79/mo), and 200 on MSP ($149/mo). dmarcian lists up to 2 active domains on Basic, up to 8 on Plus, and up to 15 on Enterprise." },
    { q: "Does dmarcian have a free plan?", a: "Yes. dmarcian offers a free Personal plan for non-business domains, limited to two active domains sending fewer than 1,250 emails per month." },
    { q: "Does MailDNSCheck process forensic DMARC reports?", a: "No. MailDNSCheck summarizes DMARC aggregate (RUA) reports on paid plans." },
  ],
};

export default function Page() {
  return <VsLanding page={page} />;
}
