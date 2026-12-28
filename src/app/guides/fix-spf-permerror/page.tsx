import { FixGuide, type FixGuideContent } from "@/components/fix-guide";
import { pageMetadata } from "@/components/seo-landing";

const guide: FixGuideContent = {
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

export const metadata = pageMetadata(guide.title, "Fix SPF PermError caused by more than 10 DNS lookups, multiple SPF records, or syntax errors. Step-by-step cleanup with a free live SPF lookup count.", "/guides/fix-spf-permerror");

export default function Page() {
  return <FixGuide guide={guide} />;
}
