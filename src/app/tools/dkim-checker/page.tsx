import { ToolPage } from "@/components/tool-page";

export const metadata = {
  title: "DKIM Checker",
  description: "Free DKIM checker that probes common selectors and accepts a custom selector.",
};

export default function Page() {
  return (
    <ToolPage
      title="DKIM checker"
      description="Probe the 15 most common DKIM selectors and optionally check a custom selector from your ESP."
      path="/tools/dkim-checker"
      showSelector
      bullets={[
        "Checks google, selector1, selector2, k1, s1, resend, klaviyo, and more",
        "Detects revoked keys with an empty p= tag",
        "Shows the published public key record when found",
      ]}
    />
  );
}
