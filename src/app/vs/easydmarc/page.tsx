import { VsLanding, US_PRICING, type VsPage } from "@/components/vs-landing";
import { pageMetadata } from "@/components/seo-landing";

export const metadata = pageMetadata(
  "MailDNSCheck vs EasyDMARC",
  "Compare MailDNSCheck and EasyDMARC on pricing, domain limits, free domain checks, DNS change alerts, and white-label reports for agencies and MSPs.",
  "/vs/easydmarc",
);

const page: VsPage = {
  path: "/vs/easydmarc",
  competitor: "EasyDMARC",
  h1: "MailDNSCheck vs EasyDMARC",
  summary: "EasyDMARC is a DMARC management platform whose business plans are limited by domain count and email volume, with higher tiers adding managed services and deliverability modules. MailDNSCheck offers flat-rate multi-domain monitoring of SPF, DMARC, DKIM, blacklists, and SSL, with a free grader that needs no login.",
  sourceUrl: "https://easydmarc.com/pricing/easydmarc/businesses",
  sourceNote: "EasyDMARC's business page shows DMARC Plus at $44.99/month or $35.99/month billed annually, and DMARC Premium at $89.99/month or $71.99/month billed annually.",
  rows: [
    ["Pricing model", US_PRICING, "DMARC Plus from $35.99/month (billed annually) for 2 domains; DMARC Premium from $71.99/month (billed annually) for 4 domains; Deliverability and Enterprise custom priced"],
    ["Free domain check without login", "Yes, live SPF, DMARC, DKIM, blacklist, and SSL grader", "EasyDMARC offers free tools; check its site for current options"],
    ["DMARC aggregate (RUA) reports", "Included from Starter", "Included in DMARC plans"],
    ["DNS change alerts", "Alerts when scheduled checks detect material DNS changes", "DMARC Premium lists proactive DMARC alerts; DNS Monitoring is listed under its DNS Manager module"],
    ["Blacklist + SSL checks", "Included on every plan", "SSL certificate monitoring is listed in the DNS Manager module; reputation monitoring is listed on Deliverability"],
    ["White-label agency reports", "Shareable white-label reports on Agency and MSP", "Not listed on the compared pricing page"],
    ["Managed services", "Not offered", "Managed DMARC, EasySPF, and managed DKIM are listed on its plans"],
  ],
  bestForThem: "You want managed DMARC, SPF, or DKIM services, or deliverability modules such as inbox placement testing, which EasyDMARC lists on higher tiers.",
  bestForUs: "You monitor many domains and want a flat monthly price for more domains, DNS change alerts, and white-label client reports.",
  faqs: [
    { q: "How many domains does each include?", a: "MailDNSCheck includes 10 domains on Starter ($29/mo), 50 on Agency ($79/mo), and 200 on MSP ($149/mo). EasyDMARC lists 2 domains on DMARC Plus and 4 domains on DMARC Premium, with custom pricing for higher tiers." },
    { q: "Does MailDNSCheck offer managed DMARC?", a: "No. MailDNSCheck monitors records, alerts you to changes, and gives copy-paste fixes, but you make DNS changes yourself or through your DNS provider." },
    { q: "Can I keep my current DMARC reporting address?", a: "Yes. You can add dmarc@maildnscheck.com alongside an existing rua address." },
  ],
};

export default function Page() {
  return <VsLanding page={page} />;
}
