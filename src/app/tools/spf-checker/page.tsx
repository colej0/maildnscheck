import { ToolPage } from "@/components/tool-page";

export const metadata = {
  title: "SPF Checker",
  description: "Free SPF checker with recursive 10-lookup counting and permerror detection.",
};

export default function Page() {
  return (
    <ToolPage
      title="SPF checker"
      description="Validate SPF syntax, detect multiple records, and recursively count DNS lookups against the RFC 7208 limit of 10."
      path="/tools/spf-checker"
      bullets={[
        "Counts include, a, mx, ptr, exists, and redirect lookups",
        "Flags +all, ?all, and SPF permerror",
        "Suggests a merged copy-paste SPF record for the detected provider",
      ]}
    />
  );
}
