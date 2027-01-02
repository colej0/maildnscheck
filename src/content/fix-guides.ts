import type { FixGuideContent } from "@/components/fix-guide";

const mailingListCaution = {
  title: "Before using p=reject on a domain whose users post to mailing lists",
  body: "RFC 9989 section 7.4 recommends that domains hosting users who may post to Internet mailing lists should not publish p=reject. Mailing lists can modify messages or relay them, causing DMARC to fail and legitimate messages to be rejected; some lists then unsubscribe recipients when their messages bounce. If you still want to publish p=reject, first publish p=none for at least a month, then p=quarantine for at least another month, and compare the aggregate reports to see the effect on your users. Sign your messages with DKIM and do not rely on SPF alone. Tell your users that their participation in mailing lists may be affected, or prohibit posting to those lists from this domain. Otherwise, stay at p=quarantine.",
};

export const googleWorkspaceGuide: FixGuideContent = {
  path: "/guides/google-workspace-dmarc",
  eyebrow: "Google Workspace",
  title: "How to Set Up SPF, DKIM & DMARC for Google Workspace",
  intro:
    "Google Workspace sends mail for your domain, but Gmail and Yahoo only trust it once SPF, DKIM, and DMARC are published in your DNS. This guide gives the exact records to copy, where to turn on DKIM in the Admin console, and how to confirm everything passes.",
  recordsHeading: "Google Workspace DNS records",
  records: [
    { label: "SPF", host: "@ (yourdomain.com)", type: "TXT", value: "v=spf1 include:_spf.google.com ~all", note: "Merge with other senders into this single record. Never publish a second v=spf1 record." },
    { label: "DKIM", host: "google._domainkey", type: "TXT", value: "v=DKIM1; k=rsa; p=MIIBIjANBgkq... (generated in Admin console)", note: "Copy the exact value Google generates. The default selector is google." },
    { label: "DMARC", host: "_dmarc", type: "TXT", value: "v=DMARC1; p=none; rua=mailto:dmarc-reports@yourdomain.com", note: "Start at p=none for at least a month, then use p=quarantine for at least another month before considering p=reject." },
    { label: "MX (receiving)", host: "@", type: "MX", value: "1 smtp.google.com", note: "Google's current single MX record for new setups. Older setups use the five ASPMX records." },
  ],
  steps: [
    { title: "Publish one SPF record that includes Google", body: "In your DNS host, find the TXT record on the root domain that starts with v=spf1. If none exists, create one with the value below. If one exists, add include:_spf.google.com to it rather than creating a new record. Two SPF records cause a permanent SPF error.", records: [{ label: "SPF", host: "@", type: "TXT", value: "v=spf1 include:_spf.google.com ~all" }] },
    { title: "Generate a DKIM key in the Google Admin console", body: "Sign in to admin.google.com as a super admin. Go to Menu, Apps, Google Workspace, Gmail, Authenticate email. Select your domain, click Generate new record, choose a 2048-bit key length, and keep the prefix selector google unless it is already in use." },
    { title: "Publish the DKIM TXT record", body: "Create a TXT record with host google._domainkey and paste the full TXT value Google shows (it starts with v=DKIM1; k=rsa; p=). If your DNS host limits TXT strings to 255 characters, split the value into quoted chunks as your provider instructs." },
    { title: "Start DKIM authentication", body: "Wait for DNS to propagate (often minutes, sometimes up to 48 hours), then return to Authenticate email and click Start authentication. The status should change to authenticating email with DKIM." },
    { title: "Add a DMARC record at p=none", body: "Create a TXT record at _dmarc with the value below, using a mailbox or reporting address you control for rua. This turns on reporting without affecting delivery.", records: [{ label: "DMARC", host: "_dmarc", type: "TXT", value: "v=DMARC1; p=none; rua=mailto:dmarc-reports@yourdomain.com" }] },
    { title: "Verify with the live grader", body: "Run the grader at the top of this page. Confirm SPF is valid with 10 or fewer lookups, DKIM shows the google selector with a public key, and DMARC is present. Send a test message to a Gmail address and check Show original: SPF, DKIM, and DMARC should all say PASS." },
    { title: "Enforce DMARC", body: "Stay at p=none for at least a month while reviewing the aggregate reports requested by rua. If legitimate mail is passing, change to p=quarantine and stay there for at least another month. Only then consider p=reject, and only if aggregate reports show no legitimate failures and your mail is signed with DKIM. Read the mailing-list caution above before publishing p=reject." },
  ],
  caution: mailingListCaution,
  tips: [
    "Publishing a second SPF record instead of merging include:_spf.google.com into the existing one.",
    "Generating the DKIM key but forgetting to click Start authentication in the Admin console.",
    "Leaving out third-party senders (CRM, billing, newsletters) from SPF or DKIM, which then fail DMARC once you enforce.",
    "Using a DKIM key shorter than 2048 bits when Google offers 2048.",
  ],
  faqs: [
    { q: "What is the SPF record for Google Workspace?", a: "v=spf1 include:_spf.google.com ~all. If you already have an SPF record, add include:_spf.google.com to it so the domain keeps exactly one SPF record." },
    { q: "What DKIM selector does Google Workspace use?", a: "The default selector is google, so the record is published at google._domainkey.yourdomain.com. You can choose a different prefix when generating the key." },
    { q: "Does Google Workspace create DMARC for me?", a: "No. Google signs DKIM and documents SPF, but DMARC is a TXT record you publish yourself at _dmarc.yourdomain.com." },
    { q: "Why does Gmail say DKIM is not authenticating?", a: "Usually the TXT record has not propagated, the value was truncated or altered when pasted, or Start authentication has not been clicked yet." },
  ],
  related: [
    ["/guides/microsoft-365-dmarc", "Microsoft 365 DMARC setup"],
    ["/guides/dmarc-quarantine-to-reject", "Move DMARC to reject"],
    ["/guides/fix-spf-permerror", "Fix SPF PermError"],
    ["/dmarc-generator", "DMARC record generator"],
    ["/spf-generator", "SPF record generator"],
  ],
};

export const microsoft365Guide: FixGuideContent = {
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
    { label: "DMARC", host: "_dmarc", type: "TXT", value: "v=DMARC1; p=none; rua=mailto:dmarc-reports@yourdomain.com" },
    { label: "MX (receiving)", host: "@", type: "MX", value: "0 yourdomain-com.mail.protection.outlook.com", note: "Copy the exact MX value from the Microsoft 365 admin center." },
  ],
  steps: [
    { title: "Publish the Microsoft 365 SPF include", body: "Add include:spf.protection.outlook.com to the single v=spf1 TXT record on your root domain. If you have no SPF record yet, create the one below.", records: [{ label: "SPF", host: "@", type: "TXT", value: "v=spf1 include:spf.protection.outlook.com -all" }] },
    { title: "Find your DKIM CNAME values", body: "Open the Microsoft Defender portal (security.microsoft.com), go to Email & collaboration, Policies & rules, Threat policies, Email authentication settings, DKIM. Select your custom domain. If DKIM is not enabled, the portal shows the two CNAME records to publish." },
    { title: "Publish both DKIM CNAMEs", body: "Create CNAME records at selector1._domainkey and selector2._domainkey pointing to the targets Microsoft shows. Some DNS hosts append your domain automatically, so enter only selector1._domainkey as the host." },
    { title: "Enable DKIM signing", body: "Return to the DKIM page and switch Sign messages for this domain with DKIM signatures to Enabled. If you see a CNAME error, DNS has not propagated yet; wait and try again." },
    { title: "Publish DMARC at p=none", body: "Create a TXT record at _dmarc with the value below. Microsoft 365 mail aligns DKIM with your custom domain once DKIM signing is on, so DMARC can pass on DKIM even when mail is forwarded.", records: [{ label: "DMARC", host: "_dmarc", type: "TXT", value: "v=DMARC1; p=none; rua=mailto:dmarc-reports@yourdomain.com" }] },
    { title: "Verify", body: "Run the live grader above and check selector1 and selector2. Send a test to Outlook.com or Gmail and confirm the headers show dkim=pass with header.d equal to your domain and dmarc=pass." },
    { title: "Move to enforcement", body: "Stay at p=none for at least a month while reviewing the aggregate reports requested by rua. Once reports show legitimate sources passing, change p=none to p=quarantine and stay there for at least another month. Only then consider p=reject, and only if aggregate reports show no legitimate failures and your mail is signed with DKIM. Read the mailing-list caution above before publishing p=reject." },
  ],
  caution: mailingListCaution,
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
    ["/guides/google-workspace-dmarc", "Google Workspace DMARC setup"],
    ["/guides/dmarc-quarantine-to-reject", "Move DMARC to reject"],
    ["/errors/550-5-7-515-outlook-dmarc-required", "Outlook 550 5.7.515 fix"],
    ["/dkim-checker", "DKIM selector checker"],
  ],
};

export const shopifyGuide: FixGuideContent = {
  path: "/guides/shopify-email-dmarc",
  eyebrow: "Shopify",
  title: "How to Fix Shopify Email Authentication (SPF, DKIM & DMARC)",
  intro:
    "Shopify sends order confirmations, shipping updates, and Shopify Email campaigns from your store's sender address. If those messages land in spam or fail DMARC, the fix is to authenticate your sender domain in Shopify and publish the DNS records it provides. Here is the exact process.",
  steps: [
    { title: "Check what is failing", body: "Run the live grader above on your store's domain. Note whether SPF is missing or has multiple records, whether a DMARC record exists, and whether DKIM selectors are found." },
    { title: "Open sender email authentication in Shopify", body: "In Shopify admin, go to Settings, then Notifications. Next to Sender email, click the authentication option (shown as Authenticate or Email domain authentication) for your custom sender domain." },
    { title: "Publish the CNAME records Shopify shows", body: "Shopify displays CNAME records for DKIM and, for some setups, a record for the return-path or mail-from domain. Add each one at your DNS provider exactly as shown; the hosts and targets are unique to your store.", records: [
      { label: "DKIM", host: "<shown by Shopify>._domainkey", type: "CNAME", value: "<target shown by Shopify>", note: "Shopify typically provides more than one DKIM CNAME." },
      { label: "Return path (if shown)", host: "<shown by Shopify>", type: "CNAME", value: "<target shown by Shopify>", note: "Aligns SPF with your domain for Shopify-sent mail." },
    ] },
    { title: "Keep a single SPF record", body: "If Shopify or your mailbox provider asks for an SPF include, merge it into the one existing v=spf1 record on your root domain. Follow the values shown in the Shopify admin rather than guessing an include." },
    { title: "Add DMARC if missing", body: "Publish a TXT record at _dmarc. Start with p=none so you can see reports before enforcing.", records: [{ label: "DMARC", host: "_dmarc", type: "TXT", value: "v=DMARC1; p=none; rua=mailto:dmarc-reports@yourdomain.com" }] },
    { title: "Verify in Shopify and with the grader", body: "Return to the sender email authentication screen and verify. Then re-run the grader. Place a test order or send a test Shopify Email to Gmail and check Show original for SPF, DKIM, and DMARC PASS." },
    { title: "Watch for other senders", body: "Review apps, helpdesks, and marketing tools that send as your domain. Each must pass aligned SPF or DKIM before you move DMARC to quarantine or reject. Stay at p=none for at least a month and then at p=quarantine for at least another month before considering p=reject." },
  ],
  caution: mailingListCaution,
  tips: [
    "Using a free mailbox address (such as @gmail.com or @yahoo.com) as the sender email, which cannot be authenticated for your domain and often fails DMARC.",
    "Adding Shopify's records with the domain duplicated in the host field.",
    "Publishing a separate SPF record for each service.",
    "Moving DMARC to reject before confirming Shopify and app mail passes.",
  ],
  faqs: [
    { q: "Why are my Shopify order emails going to spam?", a: "Common causes are an unauthenticated sender domain, missing DKIM CNAMEs, a missing or broken SPF record, or no DMARC record. Authenticate the sender domain in Shopify and verify with a live check." },
    { q: "Does Shopify set up DMARC automatically?", a: "Shopify can manage DNS for domains bought through or connected to Shopify, but you should confirm a _dmarc TXT record exists with the grader." },
    { q: "Can I use a Gmail address as my Shopify sender email?", a: "It is better to use an address on your own domain. Mail sent from a free mailbox domain on behalf of your store can fail DMARC alignment and be filtered." },
    { q: "How long do Shopify DNS changes take?", a: "Often minutes, but allow up to 48 hours for propagation before re-verifying." },
  ],
  related: [
    ["/guides/google-workspace-dmarc", "Google Workspace DMARC setup"],
    ["/guides/fix-spf-permerror", "Fix SPF PermError"],
    ["/guides/dmarc-quarantine-to-reject", "Move DMARC to reject"],
    ["/dmarc-checker", "DMARC checker"],
  ],
};

export const fixSpfPermerrorGuide: FixGuideContent = {
  path: "/guides/fix-spf-permerror",
  eyebrow: "SPF troubleshooting",
  title: "How to Fix SPF PermError (Too Many DNS Lookups)",
  intro:
    "SPF allows at most 10 DNS lookups while a receiver evaluates your record. Go over that limit, publish two SPF records, or include a broken record, and receivers return SPF PermError. DMARC then cannot pass on SPF. This guide shows how to find the cause and fix it.",
  steps: [
    { title: "Confirm the PermError and its cause", body: "Run the live grader above. It reports the SPF lookup count, whether more than one SPF record exists, and the specific PermError reasons." },
    { title: "Make sure there is exactly one SPF record", body: "Search your root domain's TXT records for every value starting with v=spf1. If there are two or more, merge their mechanisms into one record and delete the extras.", records: [
      { label: "Before (broken)", host: "@", type: "TXT", value: "v=spf1 include:_spf.google.com ~all   AND   v=spf1 include:sendgrid.net ~all" },
      { label: "After (merged)", host: "@", type: "TXT", value: "v=spf1 include:_spf.google.com include:sendgrid.net ~all" },
    ] },
    { title: "Count the DNS lookups", body: "Each include, a, mx, ptr, exists, and redirect mechanism counts as one lookup, and lookups inside included records count too. ip4, ip6, and all do not cause lookups. The grader shows the total." },
    { title: "Remove senders you no longer use", body: "Delete include mechanisms for old email platforms, CRMs, or marketing tools. This is the safest way to get back under 10 lookups." },
    { title: "Flatten or delegate only if needed", body: "If you still exceed 10 lookups, replace an include with the provider's published IP ranges (ip4/ip6) only if that provider keeps them stable, or move a high-volume sender to a subdomain with its own SPF record. Avoid ptr." },
    { title: "Fix void lookups and syntax errors", body: "More than two lookups that return no records (void lookups) also cause PermError. Remove includes that point to domains with no SPF record, and fix typos, missing spaces, or invalid mechanisms." },
    { title: "Re-check", body: "After DNS propagates, run the grader again. SPF should be valid, lookups at or under 10, and a single record present." },
  ],
  tips: [
    "Adding a new SPF record for each email service instead of merging.",
    "Counting only top-level includes and missing nested lookups.",
    "Using +all or leaving the record without an all mechanism.",
    "Flattening a provider's IPs and never updating them when the provider changes ranges.",
  ],
  faqs: [
    { q: "What does SPF PermError mean?", a: "The receiver could not evaluate your SPF record because it is invalid, for example because it exceeds 10 DNS lookups, there are multiple SPF records, or the syntax is broken." },
    { q: "Which SPF mechanisms count toward the 10-lookup limit?", a: "include, a, mx, ptr, exists, and redirect. ip4, ip6, all, and exp do not require DNS lookups." },
    { q: "Is SPF PermError the same as SPF fail?", a: "No. Fail means the sending IP is not authorized. PermError means the record itself could not be evaluated, so SPF gives no pass." },
    { q: "Does SPF PermError affect DMARC?", a: "Yes. DMARC treats a PermError as SPF not passing, so DMARC must rely on aligned DKIM or it fails." },
  ],
  related: [
    ["/errors/spf-permerror-too-many-lookups", "SPF too many lookups error"],
    ["/errors/multiple-spf-records-fix", "Multiple SPF records fix"],
    ["/spf-checker", "SPF record checker"],
    ["/spf-generator", "SPF record generator"],
    ["/guides/google-workspace-dmarc", "Google Workspace DMARC setup"],
  ],
};

export const dmarcQuarantineGuide: FixGuideContent = {
  path: "/guides/dmarc-quarantine-to-reject",
  eyebrow: "DMARC enforcement",
  title: "How to Safely Move DMARC from p=none to p=quarantine and p=reject",
  intro:
    "A DMARC record at p=none only monitors. Enforcement (quarantine or reject) is what stops spoofed mail using your domain, and mailbox providers increasingly expect it. This guide walks through moving to enforcement without blocking your own legitimate mail.",
  recordsHeading: "DMARC policy progression",
  records: [
    { label: "1. Monitor", host: "_dmarc", type: "TXT", value: "v=DMARC1; p=none; rua=mailto:dmarc-reports@yourdomain.com" },
    { label: "2. Test quarantine", host: "_dmarc", type: "TXT", value: "v=DMARC1; p=quarantine; t=y; rua=mailto:dmarc-reports@yourdomain.com" },
    { label: "3. Full quarantine", host: "_dmarc", type: "TXT", value: "v=DMARC1; p=quarantine; rua=mailto:dmarc-reports@yourdomain.com" },
    { label: "4. Reject", host: "_dmarc", type: "TXT", value: "v=DMARC1; p=reject; rua=mailto:dmarc-reports@yourdomain.com" },
  ],
  steps: [
    { title: "Start at p=none with reporting", body: "If you have no DMARC record, publish the monitor record above. Make sure aggregate reports (rua) go to a mailbox or service you actually read. These examples omit fo because receivers ignore it unless ruf is also present, and aggregate reports requested by rua are enough to decide when to enforce DMARC." },
    { title: "Inventory every legitimate sender", body: "Use at least a month of aggregate reports to list every source sending as your domain: mailbox provider, marketing platform, CRM, billing, helpdesk, and website forms." },
    { title: "Fix alignment for each sender", body: "Each legitimate source must pass SPF or DKIM with a domain that aligns with your From domain. Turn on custom DKIM for third-party senders, and fix SPF PermErrors." },
    { title: "Move to quarantine gradually", body: "After at least a month at p=none, change p=none to p=quarantine and stay there for at least another month. Optionally start with t=y, which asks receivers under RFC 9989 to test the policy without applying full quarantine, then remove t=y. Watch reports and support tickets for legitimate mail being filtered." },
    { title: "Move to reject", body: "Stay at full quarantine for at least a month. If aggregate reports show no legitimate failures after that period, you can change the policy to p=reject, provided you sign your mail with DKIM. If users of this domain post to Internet mailing lists, RFC 9989 section 7.4 recommends against p=reject; see the caution above and consider staying at p=quarantine." },
    { title: "Handle subdomains", body: "Use sp= to set a policy for subdomains, np= for non-existent subdomains, or publish DMARC on subdomains that send mail. Park unused domains at p=reject." },
    { title: "Keep monitoring", body: "New vendors and DNS edits can break alignment later. Monitor DMARC continuously and review reports after any change to your sending stack." },
  ],
  caution: {
    title: mailingListCaution.title,
    body: mailingListCaution.body,
  },
  tips: [
    "Jumping straight to p=reject before reviewing reports.",
    "Forgetting third-party senders that use your domain in the From address.",
    "Publishing more than one DMARC record at _dmarc.",
    "Setting rua to an address nobody monitors.",
  ],
  faqs: [
    { q: "What is the difference between p=none, p=quarantine, and p=reject?", a: "p=none asks receivers not to take any specific action on failing mail. Receivers send aggregate reports only if the record includes rua, at any policy level. p=quarantine asks receivers to treat failing mail as suspicious, usually sending it to spam. p=reject asks receivers to refuse failing mail." },
    { q: "How long should I stay at p=none?", a: "Stay at p=none for at least a month, until reports cover all your sending sources and legitimate sources pass aligned SPF or DKIM. Then stay at p=quarantine for at least another month before considering p=reject. RFC 9989 section 7.4 recommends these periods for domains whose users post to mailing lists, and recommends that those domains not publish p=reject." },
    { q: "What does pct do in DMARC?", a: "pct was used under RFC 7489 to apply quarantine or reject to a percentage of failing messages. RFC 9989 (May 2026) removed it. Existing records with pct are still accepted, but the tag is deprecated; use t=y to test a policy." },
    { q: "Will p=reject block forwarded email?", a: "Forwarding often breaks SPF, but aligned DKIM survives most forwarding, which is why DKIM alignment matters before enforcing." },
  ],
  related: [
    ["/dmarc-generator", "DMARC record generator"],
    ["/dmarc-checker", "DMARC checker"],
    ["/guides/google-workspace-dmarc", "Google Workspace DMARC setup"],
    ["/guides/microsoft-365-dmarc", "Microsoft 365 DMARC setup"],
    ["/errors/dmarc-alignment-failed", "DMARC alignment failed"],
  ],
};
