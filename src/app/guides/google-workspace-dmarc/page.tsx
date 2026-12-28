import { FixGuide, type FixGuideContent } from "@/components/fix-guide";
import { pageMetadata } from "@/components/seo-landing";

const guide: FixGuideContent = {
  path: "/guides/google-workspace-dmarc",
  eyebrow: "Google Workspace",
  title: "How to Set Up SPF, DKIM & DMARC for Google Workspace",
  intro:
    "Google Workspace sends mail for your domain, but Gmail and Yahoo only trust it once SPF, DKIM, and DMARC are published in your DNS. This guide gives the exact records to copy, where to turn on DKIM in the Admin console, and how to confirm everything passes.",
  recordsHeading: "Google Workspace DNS records",
  records: [
    { label: "SPF", host: "@ (yourdomain.com)", type: "TXT", value: "v=spf1 include:_spf.google.com ~all", note: "Merge with other senders into this single record. Never publish a second v=spf1 record." },
    { label: "DKIM", host: "google._domainkey", type: "TXT", value: "v=DKIM1; k=rsa; p=MIIBIjANBgkq... (generated in Admin console)", note: "Copy the exact value Google generates. The default selector is google." },
    { label: "DMARC", host: "_dmarc", type: "TXT", value: "v=DMARC1; p=none; rua=mailto:dmarc-reports@yourdomain.com; fo=1", note: "Start at p=none to collect reports, then move to quarantine and reject." },
    { label: "MX (receiving)", host: "@", type: "MX", value: "1 smtp.google.com", note: "Google's current single MX record for new setups. Older setups use the five ASPMX records." },
  ],
  steps: [
    { title: "Publish one SPF record that includes Google", body: "In your DNS host, find the TXT record on the root domain that starts with v=spf1. If none exists, create one with the value below. If one exists, add include:_spf.google.com to it rather than creating a new record. Two SPF records cause a permanent SPF error.", records: [{ label: "SPF", host: "@", type: "TXT", value: "v=spf1 include:_spf.google.com ~all" }] },
    { title: "Generate a DKIM key in the Google Admin console", body: "Sign in to admin.google.com as a super admin. Go to Menu, Apps, Google Workspace, Gmail, Authenticate email. Select your domain, click Generate new record, choose a 2048-bit key length, and keep the prefix selector google unless it is already in use." },
    { title: "Publish the DKIM TXT record", body: "Create a TXT record with host google._domainkey and paste the full TXT value Google shows (it starts with v=DKIM1; k=rsa; p=). If your DNS host limits TXT strings to 255 characters, split the value into quoted chunks as your provider instructs." },
    { title: "Start DKIM authentication", body: "Wait for DNS to propagate (often minutes, sometimes up to 48 hours), then return to Authenticate email and click Start authentication. The status should change to authenticating email with DKIM." },
    { title: "Add a DMARC record at p=none", body: "Create a TXT record at _dmarc with the value below, using a mailbox or reporting address you control for rua. This turns on reporting without affecting delivery.", records: [{ label: "DMARC", host: "_dmarc", type: "TXT", value: "v=DMARC1; p=none; rua=mailto:dmarc-reports@yourdomain.com; fo=1" }] },
    { title: "Verify with the live grader", body: "Run the grader at the top of this page. Confirm SPF is valid with 10 or fewer lookups, DKIM shows the google selector with a public key, and DMARC is present. Send a test message to a Gmail address and check Show original: SPF, DKIM, and DMARC should all say PASS." },
    { title: "Enforce DMARC", body: "After a few weeks of clean reports showing your legitimate mail passing, move to p=quarantine and then p=reject so spoofed mail is blocked." },
  ],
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
    ["/guides/dmarc-spf-dkim-google-workspace", "Google Workspace setup overview"],
    ["/guides/microsoft-365-dmarc", "Microsoft 365 DMARC setup"],
    ["/guides/dmarc-quarantine-to-reject", "Move DMARC to reject"],
    ["/guides/fix-spf-permerror", "Fix SPF PermError"],
    ["/dmarc-generator", "DMARC record generator"],
    ["/spf-generator", "SPF record generator"],
  ],
};

export const metadata = pageMetadata(guide.title, "Step-by-step Google Workspace SPF, DKIM, and DMARC setup: copy-paste DNS records, enabling DKIM in the Admin console, and a free live domain check.", "/guides/google-workspace-dmarc");

export default function Page() {
  return <FixGuide guide={guide} />;
}
