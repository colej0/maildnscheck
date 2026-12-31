import { VsLanding } from "@/components/vs-landing";
import { pageMetadata } from "@/components/seo-landing";
import { easyDmarcVs as page } from "@/content/vs-pages";

export const metadata = pageMetadata(
  "MailDNSCheck vs EasyDMARC",
  "Compare MailDNSCheck and EasyDMARC on pricing, domain limits, free domain checks, DNS change alerts, and white-label reports for agencies and MSPs.",
  "/vs/easydmarc",
);


export default function Page() {
  return <VsLanding page={page} />;
}
