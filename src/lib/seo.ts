import { MERGED_COMPARE_PATHS, MERGED_GUIDE_PATHS } from "@/lib/seo-redirects";
import { VERIFIED_COMPARISONS } from "@/content/verified-comparisons";
export type Faq = { q: string; a: string };

export type GuidePage = {
  slug: string;
  platform: string;
  title: string;
  description: string;
  spfInclude: string;
  dkimSelector: string;
  summary: string;
  steps: string[];
  faqs: Faq[];
};

export type ErrorPage = {
  slug: string;
  code: string;
  title: string;
  description: string;
  cause: string;
  symptoms: string[];
  fixes: string[];
  faqs: Faq[];
};

export type ComparePage = {
  slug: string;
  competitor: string;
  title: string;
  description: string;
  competitorPrice: string;
  competitorLimit: string;
  summary: string;
  rows: Array<{ label: string; us: string; them: string; source?: string }>;
  faqs: Faq[];
};

export const GUIDES: GuidePage[] = [
  g("google-workspace", "Google Workspace", "include:_spf.google.com", "google", "Google signs mail with the google selector after you generate a DKIM key in the Admin console."),
  g("microsoft-365", "Microsoft 365", "include:spf.protection.outlook.com", "selector1", "Microsoft 365 publishes selector1 and selector2 CNAMEs that rotate DKIM keys."),
  g("shopify", "Shopify", "include:shops.shopify.com", "shopify", "Shopify store mail and Shopify Email both need SPF alignment plus a published DKIM key."),
  g("klaviyo", "Klaviyo", "include:klaviyo.com", "klaviyo", "Klaviyo dedicated sending domains require branded DKIM CNAMEs and a merged SPF record."),
  g("hubspot", "HubSpot", "include:_spf.hubspotemail.net", "hs1", "HubSpot marketing email fails DMARC until the HubSpot DKIM records are published on your domain."),
  g("sendgrid", "SendGrid", "include:sendgrid.net", "s1", "SendGrid domain authentication uses s1/s2 CNAMEs and an include:sendgrid.net SPF mechanism."),
  g("resend", "Resend", "include:amazonses.com", "resend", "Resend domain verification publishes DKIM keys and an SPF include that must be merged with existing senders."),
  g("mailchimp", "Mailchimp", "include:servers.mcsv.net", "k1", "Mailchimp uses the k1 selector and requires SPF plus DKIM before bulk campaigns authenticate."),
  g("postmark", "Postmark", "include:spf.mtasv.net", "pm", "Postmark transactional mail authenticates with the pm selector after domain verification."),
  g("amazon-ses", "Amazon SES", "include:amazonses.com", "amazonses", "Amazon SES Easy DKIM publishes three CNAME tokens that must stay in DNS."),
  g("mailgun", "Mailgun", "include:mailgun.org", "smtp", "Mailgun domain verification provides MX, SPF, and DKIM records unique to your sending domain."),
  g("brevo", "Brevo", "include:spf.brevo.com", "mail", "Brevo (Sendinblue) requires DKIM and a merged SPF include for authenticated campaigns."),
  g("activecampaign", "ActiveCampaign", "include:emsd1.com", "dkim", "ActiveCampaign custom domains need DKIM CNAMEs plus SPF alignment for DMARC to pass."),
  g("zoho-mail", "Zoho Mail", "include:zohomail.com", "zmail", "Zoho Mail generates a DKIM selector in the admin console that must be published as TXT."),
  g("godaddy", "GoDaddy", "include:secureserver.net", "default", "GoDaddy email and Microsoft 365 sold through GoDaddy still need a single merged SPF record."),
  g("cloudflare", "Cloudflare DNS", "include:_spf.google.com", "google", "Cloudflare only hosts DNS. SPF, DKIM, and DMARC still have to match the mailbox or ESP that actually sends."),
  g("namecheap", "Namecheap", "include:spf.efwd.registrar-servers.com", "default", "Namecheap Private Email uses registrar SPF includes that break if you add Google or Microsoft without merging."),
  g("squarespace", "Squarespace", "include:_spf.google.com", "google", "Squarespace sites that send through Google Workspace still need Workspace DKIM and a DMARC record."),
  g("wix", "Wix", "include:_spf.google.com", "google", "Wix business email and third-party ESPs both write DNS; keep a single SPF record on the apex."),
  g("proton-mail", "Proton Mail", "include:_spf.protonmail.ch", "protonmail", "Proton Mail publishes DKIM selectors after you verify the custom domain."),
  g("fastmail", "Fastmail", "include:spf.messagingengine.com", "fm1", "Fastmail provides SPF, DKIM, and DMARC setup values in the domain settings screen."),
  g("outlook-com", "Outlook.com", "include:spf.protection.outlook.com", "selector1", "Consumer Outlook.com custom domains follow the same Microsoft 365 authentication records."),
  g("yahoo-mail", "Yahoo Mail", "include:_spf.mail.yahoo.com", "s1", "Yahoo mailbox hosting still needs SPF, DKIM, and DMARC if you send from a custom domain."),
  g("icloud-mail", "iCloud Mail", "include:icloud.com", "sig1", "iCloud custom domain mail requires Apple’s DKIM CNAME plus a merged SPF record."),
  g("sparkpost", "SparkPost", "include:sparkpostmail.com", "scph1220", "SparkPost sending domains need DKIM and a bounce domain for aligned SPF."),
  g("mailjet", "Mailjet", "include:spf.mailjet.com", "mailjet", "Mailjet domain authentication publishes SPF and DKIM values after sender validation."),
  g("smtp2go", "SMTP2GO", "include:spf.smtp2go.com", "smtp2go", "SMTP2GO verified senders need the provided DKIM CNAME and SPF include."),
  g("convertkit", "Kit (ConvertKit)", "include:_spf.convertkit.com", "ck", "Kit newsletters fail DMARC until the ConvertKit DKIM records are live."),
  g("campaign-monitor", "Campaign Monitor", "include:_spf.createsend.com", "cm", "Campaign Monitor custom domains require DKIM and a merged SPF include."),
  g("constant-contact", "Constant Contact", "include:spf.constantcontact.com", "ctct1", "Constant Contact authenticated sending depends on DKIM CNAMEs on your domain."),
  g("salesforce", "Salesforce", "include:_spf.salesforce.com", "sf", "Salesforce and Marketing Cloud senders need SPF includes plus DKIM keys for each sending domain."),
  g("intercom", "Intercom", "include:spf.intercom.io", "intercom", "Intercom outbound mail authenticates only after the custom sending domain records are published."),
];

function g(slug: string, platform: string, spfInclude: string, dkimSelector: string, summary: string): GuidePage {
  return {
    slug: `dmarc-spf-dkim-${slug}`,
    platform,
    title: `${platform} DMARC, SPF & DKIM Setup Guide`,
    description: `Set up SPF, DKIM, and DMARC for ${platform}. Copy-paste DNS records, lookup-limit checks, and a live deliverability grader.`,
    spfInclude,
    dkimSelector,
    summary,
    steps: [
      `Inventory every service that sends mail as your domain, including ${platform}, your mailbox provider, and any CRM or billing tool.`,
      `Publish exactly one SPF TXT record on the apex that includes ${spfInclude} plus every other sender, ending in ~all or -all.`,
      `Enable DKIM in ${platform} and publish the ${dkimSelector} selector (or the CNAME values the console shows).`,
      `Add a DMARC record at _dmarc.yourdomain with p=none and a rua address, stay at p=none for at least a month, then move to p=quarantine for at least another month. Only consider p=reject after both periods if aggregate reports show legitimate mail passing and your mail is signed with DKIM. If users of the domain post to Internet mailing lists, RFC 9989 section 7.4 recommends against p=reject, because lists can cause legitimate messages to fail DMARC. For such domains, consider staying at p=quarantine.`,
      `Re-run the MailDNSCheck grader to confirm SPF lookups stay at or under 10 and that DMARC alignment passes.`,
    ],
    faqs: [
      { q: `Does ${platform} set up DMARC automatically?`, a: `No. ${platform} can sign DKIM and may document an SPF include, but DMARC is a TXT record you publish at _dmarc on your domain.` },
      { q: `What SPF include does ${platform} use?`, a: `Most ${platform} setups include ${spfInclude}. Always confirm the current value in the vendor console before publishing.` },
      { q: "How do I avoid the 10 DNS lookup SPF limit?", a: "Merge every include into one record, remove unused ESPs, and flatten only when a vendor’s nested includes push you over 10 lookups." },
    ],
  };
}

export const ERRORS: ErrorPage[] = [
  e("550-5-7-26-gmail-unauthenticated", "550 5.7.26", "Gmail 550 5.7.26 unauthenticated email", "Gmail rejected the message because the sending domain failed SPF/DKIM authentication or DMARC alignment."),
  e("550-5-7-515-outlook-dmarc-required", "550 5.7.515", "Outlook 550 5.7.515 DMARC required", "Microsoft rejected mail because the domain lacks a passing DMARC policy or aligned authentication."),
  e("spf-permerror-too-many-lookups", "SPF permerror", "SPF too many DNS lookups", "The SPF record exceeded the RFC 7208 limit of 10 DNS-querying mechanisms, so receivers treat SPF as permerror."),
  e("multiple-spf-records-fix", "SPF permerror", "Multiple SPF records", "Two or more v=spf1 TXT records are published. Receivers cannot evaluate SPF and return permerror."),
  e("dmarc-alignment-failed", "DMARC fail", "DMARC alignment failed", "SPF or DKIM may have passed, but neither authenticated domain aligned with the From: header domain."),
  e("dkim-signature-missing", "DKIM fail", "DKIM signature missing", "The message arrived without a DKIM signature, or the selector’s public key is missing from DNS."),
  e("550-5-7-1-spf-fail", "550 5.7.1", "SPF fail 550 5.7.1", "The connecting IP is not authorized by the domain’s SPF record."),
  e("421-4-7-0-try-again-later", "421 4.7.0", "421 4.7.0 try again later", "The receiver deferred the message because of reputation, rate limits, or temporary authentication problems."),
  e("550-5-1-1-user-unknown", "550 5.1.1", "550 5.1.1 user unknown", "The recipient mailbox does not exist. This is a bounce, not an authentication failure, but it still hurts reputation."),
  e("554-5-7-1-relay-access-denied", "554 5.7.1", "Relay access denied", "The server refused to relay the message because the client was not authenticated or not on an allowlist."),
  e("dmarc-p-none-rejected", "p=none", "DMARC p=none still rejected", "Some receivers now distrust domains that publish DMARC without moving toward enforcement, especially for bulk mail."),
  e("bimi-logo-not-showing", "BIMI", "BIMI logo not showing", "BIMI requires enforced DMARC (quarantine or reject), a valid SVG logo, and often a VMC certificate."),
  e("mta-sts-policy-invalid", "MTA-STS", "MTA-STS policy invalid", "The _mta-sts TXT record, HTTPS policy file, or certificate does not match what senders expect."),
  e("ptr-record-missing", "PTR", "Missing reverse DNS PTR record", "The sending IP has no PTR record, or the PTR does not forward-confirm, which many receivers treat as suspicious."),
  e("550-5-7-25-forwarding-spf", "550 5.7.25", "Forwarding broke SPF", "A forwarder resent the message from an IP that is not in the original domain’s SPF record."),
  e("yahoo-dmarc-required", "Yahoo DMARC", "Yahoo DMARC required", "Yahoo’s bulk-sender rules require SPF or DKIM plus a published DMARC record."),
  e("spf-softfail", "SPF softfail", "SPF softfail ~all", "The sender IP is not listed, and the record ends in ~all, so receivers mark SPF as softfail."),
  e("dkim-body-hash-mismatch", "DKIM fail", "DKIM body hash mismatch", "The message body changed after signing, often because of a footer, disclaimer, or mailing-list rewrite."),
  e("550-blacklist-rejected", "550 blacklist", "Rejected by blacklist", "The sending IP or domain is listed on a DNSBL such as Spamhaus, SpamCop, or Barracuda."),
  e("ssl-certificate-expired-smtp", "TLS", "SMTP TLS certificate expired", "The receiving or sending host presented an expired certificate, so TLS delivery or HTTPS checks fail."),
  e("dmarc-rua-not-received", "RUA", "DMARC aggregate reports not arriving", "The rua mailbox is missing, rejecting mail, or the reporting address is not authorized to receive reports."),
  e("spf-include-loop", "SPF permerror", "SPF include loop", "Two SPF records include each other, so evaluation never terminates and receivers return permerror."),
];

function e(slug: string, code: string, title: string, cause: string): ErrorPage {
  return {
    slug,
    code,
    title: `${title} — cause and fix`,
    description: `Fix ${code}: ${cause} Check SPF, DKIM, DMARC, and blacklist status with a live domain grader.`,
    cause,
    symptoms: [
      `Bounce or deferral text includes ${code}.`,
      "Inbox placement drops even though the mailbox provider dashboard looks healthy.",
      "DMARC aggregate reports show SPF or DKIM fail for otherwise legitimate sources.",
    ],
    fixes: [
      "Run a live MailDNSCheck check on the From: domain and read the SPF lookup count, DKIM selectors, and DMARC policy.",
      "Publish or repair the missing authentication record, keeping a single SPF TXT record.",
      "Confirm the ESP is signing DKIM with your domain, not a vendor domain.",
      "After DNS propagates, send a test message to Gmail and Outlook and inspect Authentication-Results.",
    ],
    faqs: [
      { q: `What does ${code} mean?`, a: cause },
      { q: "How long until DNS fixes take effect?", a: "Most receivers see new TXT records within minutes to a few hours, depending on TTL. Re-check with the grader after publishing." },
      { q: "Should I change DMARC to p=none to stop bounces?", a: "Only as a temporary diagnostic. The durable fix is aligned SPF or DKIM plus a monitored DMARC policy." },
    ],
  };
}

export const COMPARES: ComparePage[] = [
  c("easydmarc", "EasyDMARC", "$44.99/mo", "2 domains"),
  c("dmarcian", "dmarcian", "Basic $24/mo", "up to 2 active domains"),
  c("mxtoolbox", "MXToolbox Delivery Center", "$129/mo", "5 domains"),
  c("powerdmarc", "PowerDMARC", "Per-domain paid tiers", "Limited starter domains"),
  c("valimail", "Valimail", "Enterprise pricing", "Sales-led"),
  c("glockapps", "GlockApps", "Essential $59/mo", "Paid plans from $59/mo"),
  c("postmark-dmarc", "Postmark DMARC", "$14/mo per domain", "Reporting only"),
  c("dmarc-analyzer", "DMARC Analyzer", "Enterprise pricing", "Sales-led"),
  c("fraudmarc", "Fraudmarc", "Paid community + enterprise", "Varies"),
  c("ondmarc", "OnDMARC", "Enterprise pricing", "Sales-led"),
  c("uriports", "URIports", "Pebble USD 7/mo", "Reporting plans from USD 7/mo"),
  c("dmarcadvisor", "DMARC Advisor", "Managed service pricing", "Sales-led"),
];

function c(slug: string, competitor: string, competitorPrice: string, competitorLimit: string): ComparePage {
  const verified = VERIFIED_COMPARISONS["maildnscheck-vs-" + slug];
  const page: ComparePage = {
    slug: `maildnscheck-vs-${slug}`,
    competitor,
    title: `MailDNSCheck vs ${competitor}`,
    description: `Compare MailDNSCheck and ${competitor} on multi-domain pricing, DMARC monitoring, SPF/DKIM checks, and self-serve cancellation.`,
    competitorPrice,
    competitorLimit,
    summary: `${competitor} is a known name in email authentication, but many teams outgrow per-domain pricing. MailDNSCheck monitors 10 domains for $29/mo, 50 for $79/mo, and 200 for $149/mo, with a free live grader and self-serve Stripe billing.`,
    rows: [
      { label: "Entry paid plan", us: "$29/mo for 10 domains", them: `${competitorPrice} (${competitorLimit})` },
      { label: "Free live grader", us: "Unlimited ad-hoc checks", them: "Varies; often gated" },
      { label: "DMARC RUA reports", us: "Included from Starter", them: "Usually paid" },
      { label: "Blacklist + SSL checks", us: "Included on every plan", them: "Not verified; check with the vendor" },
      { label: "Cancellation", us: "Self-serve Stripe portal", them: "Not verified; check the vendor terms" },
    ],
    faqs: [
      { q: `Is MailDNSCheck a full replacement for ${competitor}?`, a: `MailDNSCheck covers live SPF/DKIM/DMARC grading, multi-domain monitoring, DNS drift alerts, blacklist checks, and DMARC RUA summaries. If you need a vendor-specific forensic workflow, compare feature by feature.` },
      { q: "Can I keep my current DMARC rua address?", a: "Yes. Add dmarc@maildnscheck.com alongside your existing rua mailbox." },
      { q: "Do I need a credit card for the free grader?", a: "No. Instant domain checks are public. Monitoring one domain is free after signup." },
    ],
  };
  if (verified) {
    page.competitorPrice = verified.price;
    page.competitorLimit = verified.limit;
    page.summary = verified.intro + " MailDNSCheck monitors 10 domains for $29/mo, 50 for $79/mo, and 200 for $149/mo, with a free live grader and self-serve Stripe billing.";
    page.rows = verified.rows;
  }
  return page;
}

export function getGuide(slug: string) {
  return GUIDES.find((page) => page.slug === slug) ?? null;
}
export function getError(slug: string) {
  return ERRORS.find((page) => page.slug === slug) ?? null;
}
export function getCompare(slug: string) {
  return COMPARES.find((page) => page.slug === slug) ?? null;
}

export function allSeoPaths() {
  return [
    ...GUIDES.filter((page) => !MERGED_GUIDE_PATHS[page.slug]).map((page) => `/guides/${page.slug}`),
    ...ERRORS.map((page) => `/errors/${page.slug}`),
    ...COMPARES.filter((page) => !MERGED_COMPARE_PATHS[page.slug]).map((page) => `/compare/${page.slug}`),
  ];
}
