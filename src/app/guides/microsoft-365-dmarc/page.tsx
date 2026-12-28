import { FixGuide, type FixGuideContent } from "@/components/fix-guide";
import { pageMetadata } from "@/components/seo-landing";

const guide: FixGuideContent = {
  path: "/guides/microsoft-365-dmarc",
  eyebrow: "Microsoft 365",
  title: "How to Set Up SPF, DKIM & DMARC for Microsoft 365",
  intro:
    "Microsoft 365 requires SPF, and since 2025 Outlook.com rejects bulk mail that fails authentication. This guide shows the exact SPF record, the two DKIM CNAME records Microsoft generates for your tenant, and a DMARC record you can publish today.",
  recordsHeading: "Microsoft 365 DNS records",
  records: [
    { label: "SPF", host: "@ (yourdomain.com)", type: "TXT", value: "v=spf1 include:spf.protection.outlook.com -all", note: "Merge with other senders. Keep exactly one SPF record." },
    { label: "DKIM selector 1", host: "selector1._domainkey", type: "CNAME", value: "selector1-yourdomain-com._domainkey.<tenant>.<partition>.onmicrosoft.com", note: "Copy the exact target from the Defender portal. Dots in your domain become hyphens." },
    { label: "DKIM selector 2", host: "selector2._domainkey", type: "CNAME", value: "selector2-yourdomain-com._domainkey.<tenant>.<partition>.onmicrosoft.com", note: "Second key used for rotation." },
    { label: "DMARC", host: "_dmarc", type: "TXT", value: "v=DMARC1; p=none; rua=mailto:dmarc-reports@yourdomain.com; fo=1" },
    { label: "MX (receiving)", host: "@", type: "MX", value: "0 yourdomain-com.mail.protection.outlook.com", note: "Copy the exact MX value from the Microsoft 365 admin center." },
  ],
  steps: [
    { title: "Publish the Microsoft 365 SPF include", body: "Add include:spf.protection.outlook.com to the single v=spf1 TXT record on your root domain. If you have no SPF record yet, create the one below.", records: [{ label: "SPF", host: "@", type: "TXT", value: "v=spf1 include:spf.protection.outlook.com -all" }] },
    { title: "Find your DKIM CNAME values", body: "Open the Microsoft Defender portal (security.microsoft.com), go to Email & collaboration, Policies & rules, Threat policies, Email authentication settings, DKIM. Select your custom domain. If DKIM is not enabled, the portal shows the two CNAME records to publish." },
    { title: "Publish both DKIM CNAMEs", body: "Create CNAME records at selector1._domainkey and selector2._domainkey pointing to the targets Microsoft shows. Some DNS hosts append your domain automatically, so enter only selector1._domainkey as the host." },
    { title: "Enable DKIM signing", body: "Return to the DKIM page and switch Sign messages for this domain with DKIM signatures to Enabled. If you see a CNAME error, DNS has not propagated yet; wait and try again." },
    { title: "Publish DMARC at p=none", body: "Create a TXT record at _dmarc with the value below. Microsoft 365 mail aligns DKIM with your custom domain once DKIM signing is on, so DMARC can pass on DKIM even when mail is forwarded.", records: [{ label: "DMARC", host: "_dmarc", type: "TXT", value: "v=DMARC1; p=none; rua=mailto:dmarc-reports@yourdomain.com; fo=1" }] },
    { title: "Verify", body: "Run the live grader above and check selector1 and selector2. Send a test to Outlook.com or Gmail and confirm the headers show dkim=pass with header.d equal to your domain and dmarc=pass." },
    { title: "Move to enforcement", body: "Once reports show legitimate sources passing, change p=none to p=quarantine, then p=reject." },
  ],
  tips: [
    "Publishing DKIM as TXT records instead of the CNAMEs Microsoft provides.",
    "Enabling DKIM before both CNAMEs resolve, which produces an error in the portal.",
    "Forgetting that mail sent through connectors or third-party services may not be DKIM-signed by Microsoft 365.",
    "Creating a second SPF record for Microsoft instead of merging the include.",
  ],
  faqs: [
    { q: "What is the SPF record for Microsoft 365?", a: "v=spf1 include:spf.protection.outlook.com -all, merged with any other services that send mail for your domain." },
    { q: "Why does Microsoft 365 use CNAME records for DKIM?", a: "The CNAMEs point to keys Microsoft hosts, which lets Microsoft rotate DKIM keys without you changing DNS again." },
    { q: "How do I find my DKIM CNAME targets?", a: "In the Microsoft Defender portal under Email authentication settings, DKIM, select the domain. The portal displays the exact selector1 and selector2 targets for your tenant." },
    { q: "Do subdomains need their own DKIM?", a: "Microsoft 365 can sign mail from subdomains with the parent domain's keys, but each subdomain that sends mail should be checked for SPF and DMARC alignment." },
  ],
  related: [
    ["/guides/dmarc-spf-dkim-microsoft-365", "Microsoft 365 setup overview"],
    ["/guides/google-workspace-dmarc", "Google Workspace DMARC setup"],
    ["/guides/dmarc-quarantine-to-reject", "Move DMARC to reject"],
    ["/errors/550-5-7-515-outlook-dmarc-required", "Outlook 550 5.7.515 fix"],
    ["/dkim-checker", "DKIM selector checker"],
  ],
};

export const metadata = pageMetadata(guide.title, "Set up SPF, DKIM, and DMARC for Microsoft 365 with the exact SPF include, both DKIM CNAME records, a starter DMARC record, and a free live domain check.", "/guides/microsoft-365-dmarc");

export default function Page() {
  return <FixGuide guide={guide} />;
}
