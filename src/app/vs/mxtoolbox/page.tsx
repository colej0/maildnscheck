import { VsLanding } from "@/components/vs-landing";
import { pageMetadata } from "@/components/seo-landing";
import { mxtoolboxVs as page } from "@/content/vs-pages";

export const metadata = pageMetadata(
  "MailDNSCheck vs MxToolbox",
  "Compare MailDNSCheck and MxToolbox on pricing, domain limits, free domain checks, DNS change alerts, and white-label reports for agencies and MSPs.",
  "/vs/mxtoolbox",
);


export default function Page() {
  return <VsLanding page={page} />;
}
