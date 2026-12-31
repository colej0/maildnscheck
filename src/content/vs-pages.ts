import { US_PRICING, type VsPage } from "@/components/vs-landing";

export const easyDmarcVs: VsPage = {
  path: "/vs/easydmarc",
  competitor: "EasyDMARC",
  h1: "MailDNSCheck vs EasyDMARC",
  summary: "EasyDMARC is a DMARC management platform whose business plans are limited by domain count and email volume, with higher tiers adding managed services and deliverability modules. MailDNSCheck offers flat-rate multi-domain monitoring of SPF, DMARC, DKIM, blacklists, and SSL, with a free grader that needs no login.",
  sourceUrl: "https://easydmarc.com/pricing/businesses",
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

export const mxtoolboxVs: VsPage = {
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

export const dmarcianVs: VsPage = {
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
