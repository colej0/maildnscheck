import type { Faq } from "@/components/seo-landing";

export const spfCheckerFaqs: Faq[] = [
  { q: "What does an SPF record do?", a: "SPF (Sender Policy Framework) is a DNS TXT record that lists which mail servers are allowed to send email for your domain. Receiving servers compare the sending IP against that list." },
  { q: "Why is there a 10 DNS lookup limit?", a: "RFC 7208 limits SPF evaluation to 10 DNS-querying mechanisms (include, a, mx, ptr, exists, and redirect). Going over the limit causes a permerror, and receivers may treat SPF as failed." },
  { q: "Can a domain have more than one SPF record?", a: "No. A domain must publish a single SPF record. Two records starting with v=spf1 cause a permerror. Merge all senders into one record instead." },
  { q: "What is the difference between ~all and -all?", a: "~all is a softfail: unauthorized senders are marked but usually still accepted. -all is a hard fail that tells receivers unauthorized senders are not permitted." },
  { q: "Is the SPF checker free?", a: "Yes. You can check any domain without creating an account. Monitoring a domain over time is free for one domain after signup." },
];

export const dmarcCheckerFaqs: Faq[] = [
  { q: "Where is a DMARC record published?", a: "DMARC is published as a TXT record at _dmarc.yourdomain.com and starts with v=DMARC1." },
  { q: "What do p=none, p=quarantine, and p=reject mean?", a: "p=none asks receivers not to take any specific action on failing mail. Aggregate reports are sent only to the addresses listed in rua; without rua, receivers do not send aggregate reports, regardless of the policy. p=quarantine asks receivers to send failing mail to spam. p=reject asks receivers to reject failing mail." },
  { q: "What is DMARC alignment?", a: "DMARC passes when SPF or DKIM passes and the domain it authenticates matches the domain in the From address. adkim and aspf set whether that match must be exact (strict) or can be a subdomain (relaxed)." },
  { q: "Why am I not receiving DMARC reports?", a: "Reports only go to addresses in the rua tag. If rua points to another organization's domain, that domain must publish a record authorizing your domain to send reports there." },
  { q: "Is the DMARC checker free?", a: "Yes. You can check any domain without an account." },
];

export const dkimCheckerFaqs: Faq[] = [
  { q: "What is a DKIM selector?", a: "A selector is a label that lets a domain publish several DKIM keys. The public key is stored at selector._domainkey.yourdomain.com, and the selector is named in the DKIM-Signature header of each message." },
  { q: "How do I find my DKIM selector?", a: "Check your email provider's DKIM setup page, or open the headers of a message you sent and look for the s= value in the DKIM-Signature header. Enter it in the custom selector field." },
  { q: "Which selectors does the checker try?", a: "It probes common selectors including google, selector1, selector2, default, k1, s1, s2, resend, mail, dkim, mandrill, shopify, klaviyo, and pm, plus any custom selector you enter." },
  { q: "What does a revoked DKIM key look like?", a: "A DKIM record with an empty p= tag means the key has been revoked and signatures using that selector will fail." },
  { q: "Is the DKIM checker free?", a: "Yes. You can check any domain without an account." },
];

export const blacklistCheckerFaqs: Faq[] = [
  { q: "What is an email blacklist?", a: "A DNS blacklist (DNSBL) is a list of IP addresses or domains associated with spam. Many receiving mail servers check these lists and may reject or spam-folder mail from listed senders." },
  { q: "Which blacklists does this checker query?", a: "It resolves the IPv4 addresses behind your domain's MX records and queries Spamhaus ZEN, SpamCop, Barracuda, and SORBS." },
  { q: "Why does the checker look at MX IP addresses?", a: "MX records point to the mail servers that receive mail for a domain. Their IP addresses are a public signal of the domain's mail infrastructure. If a list refuses or rate-limits the query, the result is shown as unavailable rather than listed." },
  { q: "What should I do if an IP is listed?", a: "Find and fix the cause first, such as a compromised account or a misconfigured server, then follow the delisting process published by that blacklist operator." },
  { q: "Is the blacklist checker free?", a: "Yes. You can check any domain without an account." },
];

export const spfGeneratorFaqs: Faq[] = [
  { q: "How does the lookup count work?", a: "Each include, a, mx, ptr, exists, and redirect term counts as one DNS lookup, and lookups inside included records count too. The generator resolves included records live over DNS and adds their nested lookups. ip4 and ip6 mechanisms do not count." },
  { q: "What happens if SPF needs more than 10 lookups?", a: "Receivers return a permerror, and SPF may be treated as failed. Remove includes for services you no longer use to get back under the limit." },
  { q: "Should I use ~all or -all?", a: "~all (softfail) marks unauthorized senders but usually still delivers them. -all (hard fail) says unauthorized senders are not permitted. Many domains use ~all while testing and -all once SPF is complete." },
  { q: "I already have an SPF record. Can I add this one?", a: "No. A domain must have only one SPF record. Edit the existing record and merge the senders into it." },
  { q: "Does SPF alone satisfy DMARC?", a: "No. DMARC passes if SPF or DKIM passes and the authenticated domain aligns with the From domain. Set up DKIM as well." },
];

export const dmarcGeneratorFaqs: Faq[] = [
  { q: "Which DMARC policy should I start with?", a: "Most domains start with p=none and a rua address so they can collect reports without affecting delivery. Start with p=none for at least a month, then use p=quarantine for at least another month. Consider p=reject only after at least a month at each stage, once aggregate reports show legitimate mail passing and all your mail is signed with DKIM. If users of the domain post to Internet mailing lists, RFC 9989 section 7.4 recommends against p=reject, because lists can cause legitimate messages to fail DMARC. For such domains, consider staying at p=quarantine." },
  { q: "Where do I publish the generated record?", a: "Add a TXT record with the host _dmarc.yourdomain.com (some DNS hosts only want _dmarc) and paste the generated value." },
  { q: "What does the sp tag do?", a: "sp sets the policy for subdomains. If it is omitted, subdomains use the policy in p." },
  { q: "What is the difference between relaxed and strict alignment?", a: "Relaxed alignment lets a subdomain of the From domain pass. Strict alignment requires an exact domain match. Relaxed is the default." },
  { q: "Can I send DMARC reports to MailDNSCheck?", a: "Yes. On paid plans, MailDNSCheck ingests DMARC aggregate reports. Add dmarc@maildnscheck.com as a rua address, alongside any existing rua address." },
];

export const agenciesFaqs: Faq[] = [
  { q: "How many client domains can I monitor?", a: "Agency covers 50 domains for $79/month ($780/year). MSP covers 200 domains for $149/month ($1,500/year). Starter covers 10 domains for $29/month, and the free plan monitors 1 domain." },
  { q: "Can I share reports without MailDNSCheck branding?", a: "Yes. Agency and MSP include white-label shareable reports, which you can turn on in Settings." },
  { q: "Can I try it on a client domain first?", a: "Yes. The free grader checks any domain without an account, and the free plan monitors one domain after signup." },
  { q: "How will I know when a client changes DNS?", a: "MailDNSCheck compares each scheduled check with the previous result and records an alert when material DNS changes are detected, delivered by email and, on Starter and above, by Slack, Discord, or webhook." },
  { q: "How do I cancel?", a: "Paid plans are billed through Stripe, and you can manage or cancel the subscription from the billing portal in Settings." },
];
