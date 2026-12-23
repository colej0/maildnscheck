import { VsLanding, US_PRICING, type VsPage } from "@/components/vs-landing";
import { pageMetadata } from "@/components/seo-landing";

export const metadata = pageMetadata(
  "MailDNSCheck vs MxToolbox",
  "Compare MailDNSCheck and MxToolbox on pricing, domain limits, free domain checks, DNS change alerts, and white-label reports for agencies and MSPs.",
  "/vs/mxtoolbox",
);

const page: VsPage = {
  path: "/vs/mxtoolbox",
  competitor: "MxToolbox",
  h1: "MailDNSCheck vs MxToolbox",
  summary: "MxToolbox is a long-running suite of DNS and email delivery tools, and its paid Delivery Center plans add inbox placement testing and mail flow monitoring. MailDNSCheck focuses on scheduled SPF, DMARC, DKIM, blacklist, and SSL monitoring priced by the number of domains, with a free grader that needs no login.",
  sourceUrl: "https://mxtoolbox.com/c/products/matrix",
  sourceNote: "",
  rows: [
    ["Pricing model", US_PRICING, "Free plan; Delivery Center $129/month for 5 domains; Delivery Center Plus $399/month for 5 domains"],
    ["Free plan", "1 monitored domain, daily checks, email alerts", "1 domain with weekly blacklist monitoring"],
    ["Free domain check without login", "Yes, live SPF, DMARC, DKIM, blacklist, and SSL grader", "Yes, public lookup tools"],
    ["DNS change alerts", "Alerts when scheduled checks detect material DNS changes", "Delivery Center includes configuration analysis and blacklist monitoring"],
    ["DMARC aggregate (RUA) reports", "Included from Starter", "Delivery Center includes DMARC email delivery performance reporting"],
    ["Blacklist checks", "Spamhaus ZEN, SpamCop, Barracuda, and SORBS on every plan", "Free users: top 30 blacklists; paid plans add more"],
    ["Inbox placement testing", "Not offered", "Delivery Center: 30 per month; Plus: 100 per month"],
    ["White-label agency reports", "Shareable white-label reports on Agency and MSP", "Not listed on the compared pricing page"],
  ],
  bestForThem: "You need inbox placement testing, mail flow monitoring, or SPF flattening, which MxToolbox lists on its Delivery Center plans.",
  bestForUs: "You manage many domains and want flat-rate monitoring of authentication, blacklist, and SSL records, plus white-label reports for clients.",
  faqs: [
    { q: "Is MailDNSCheck a full replacement for MxToolbox?", a: "Not for every use case. MxToolbox offers inbox placement testing and mail flow monitoring on paid plans, which MailDNSCheck does not. MailDNSCheck focuses on scheduled DNS authentication, blacklist, and SSL monitoring across multiple domains." },
    { q: "Can I check a domain for free on both?", a: "Yes. MailDNSCheck's grader runs live checks without an account, and MxToolbox offers public lookup tools." },
    { q: "How many domains does each include?", a: "MailDNSCheck includes 10 domains on Starter ($29/mo), 50 on Agency ($79/mo), and 200 on MSP ($149/mo). MxToolbox lists 5 domains on Delivery Center ($129/month) and Delivery Center Plus ($399/month)." },
  ],
};

export default function Page() {
  return <VsLanding page={page} />;
}
