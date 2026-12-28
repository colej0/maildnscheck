import { FixGuide, type FixGuideContent } from "@/components/fix-guide";
import { pageMetadata } from "@/components/seo-landing";

const guide: FixGuideContent = {
  path: "/guides/dmarc-quarantine-to-reject",
  eyebrow: "DMARC enforcement",
  title: "How to Safely Move DMARC from p=none to p=quarantine and p=reject",
  intro:
    "A DMARC record at p=none only monitors. Enforcement (quarantine or reject) is what stops spoofed mail using your domain, and mailbox providers increasingly expect it. This guide walks through moving to enforcement without blocking your own legitimate mail.",
  recordsHeading: "DMARC policy progression",
  records: [
    { label: "1. Monitor", host: "_dmarc", type: "TXT", value: "v=DMARC1; p=none; rua=mailto:dmarc-reports@yourdomain.com; fo=1" },
    { label: "2. Partial quarantine", host: "_dmarc", type: "TXT", value: "v=DMARC1; p=quarantine; pct=25; rua=mailto:dmarc-reports@yourdomain.com; fo=1" },
    { label: "3. Full quarantine", host: "_dmarc", type: "TXT", value: "v=DMARC1; p=quarantine; rua=mailto:dmarc-reports@yourdomain.com; fo=1" },
    { label: "4. Reject", host: "_dmarc", type: "TXT", value: "v=DMARC1; p=reject; rua=mailto:dmarc-reports@yourdomain.com; fo=1" },
  ],
  steps: [
    { title: "Start at p=none with reporting", body: "If you have no DMARC record, publish the monitor record above. Make sure aggregate reports (rua) go to a mailbox or service you actually read." },
    { title: "Inventory every legitimate sender", body: "Use two to four weeks of aggregate reports to list every source sending as your domain: mailbox provider, marketing platform, CRM, billing, helpdesk, and website forms." },
    { title: "Fix alignment for each sender", body: "Each legitimate source must pass SPF or DKIM with a domain that aligns with your From domain. Turn on custom DKIM for third-party senders, and fix SPF PermErrors." },
    { title: "Move to quarantine gradually", body: "Change p=none to p=quarantine. Optionally start with pct=25 so only a portion of failing mail is quarantined, then raise pct to 100. Watch reports and support tickets for legitimate mail being filtered." },
    { title: "Move to reject", body: "When quarantine at 100% shows no legitimate failures for a couple of weeks, change the policy to p=reject. Failing mail is then refused by receivers." },
    { title: "Handle subdomains", body: "Use sp= to set a policy for subdomains, or publish DMARC on subdomains that send mail. Park unused domains at p=reject." },
    { title: "Keep monitoring", body: "New vendors and DNS edits can break alignment later. Monitor DMARC continuously and review reports after any change to your sending stack." },
  ],
  tips: [
    "Jumping straight to p=reject before reviewing reports.",
    "Forgetting third-party senders that use your domain in the From address.",
    "Publishing more than one DMARC record at _dmarc.",
    "Setting rua to an address nobody monitors.",
  ],
  faqs: [
    { q: "What is the difference between p=none, p=quarantine, and p=reject?", a: "p=none only reports. p=quarantine asks receivers to treat failing mail as suspicious, usually sending it to spam. p=reject asks receivers to refuse failing mail." },
    { q: "How long should I stay at p=none?", a: "Long enough to collect reports covering all your sending sources, often two to four weeks, and until legitimate sources pass aligned SPF or DKIM." },
    { q: "What does pct do in DMARC?", a: "pct applies the quarantine or reject policy to a percentage of failing messages, which lets you ramp up enforcement gradually." },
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

export const metadata = pageMetadata(guide.title, "Safely move DMARC from p=none to p=quarantine and p=reject: review reports, fix alignment, ramp up with pct, and copy-paste policy records.", "/guides/dmarc-quarantine-to-reject");

export default function Page() {
  return <FixGuide guide={guide} />;
}
