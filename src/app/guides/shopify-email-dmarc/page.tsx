import { FixGuide, type FixGuideContent } from "@/components/fix-guide";
import { pageMetadata } from "@/components/seo-landing";

const guide: FixGuideContent = {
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
    { title: "Watch for other senders", body: "Review apps, helpdesks, and marketing tools that send as your domain. Each must pass aligned SPF or DKIM before you move DMARC to quarantine or reject." },
  ],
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
    ["/guides/dmarc-spf-dkim-shopify", "Shopify setup overview"],
    ["/guides/google-workspace-dmarc", "Google Workspace DMARC setup"],
    ["/guides/fix-spf-permerror", "Fix SPF PermError"],
    ["/guides/dmarc-quarantine-to-reject", "Move DMARC to reject"],
    ["/dmarc-checker", "DMARC checker"],
  ],
};

export const metadata = pageMetadata(guide.title, "Fix Shopify email authentication for order notifications and Shopify Email: authenticate your sender domain, publish DKIM CNAMEs, keep one SPF record, and add DMARC.", "/guides/shopify-email-dmarc");

export default function Page() {
  return <FixGuide guide={guide} />;
}
