import { ToolPage } from "@/components/tool-page";

export const metadata = {
  title: "Email Blacklist Checker",
  description: "Check MX host IPs against Spamhaus, SpamCop, Barracuda, and SORBS.",
};

export default function Page() {
  return (
    <ToolPage
      title="Email blacklist checker"
      description="Resolve MX hosts and query major DNSBLs for the sending IPs behind your domain."
      path="/tools/blacklist-checker"
      bullets={[
        "Spamhaus ZEN, SpamCop, Barracuda, and SORBS",
        "Checks IPv4 addresses behind published MX records",
        "Surfaces listings next to SPF, DKIM, and DMARC health",
      ]}
    />
  );
}
