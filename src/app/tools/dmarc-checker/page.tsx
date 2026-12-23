import { ToolPage } from "@/components/tool-page";

export const metadata = {
  title: "DMARC Checker",
  description: "Free DMARC checker for policy, alignment, pct, rua, and ruf records.",
};

export default function Page() {
  return (
    <ToolPage
      title="DMARC checker"
      description="Look up _dmarc records, policy enforcement, reporting addresses, and alignment mode in one live scan."
      path="/tools/dmarc-checker"
      bullets={[
        "Detects missing DMARC and p=none monitoring-only policies",
        "Parses rua/ruf, pct, adkim, and aspf",
        "Pairs the result with SPF, DKIM, and a 0–100 deliverability score",
      ]}
    />
  );
}
