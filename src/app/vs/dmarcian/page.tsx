import { VsLanding } from "@/components/vs-landing";
import { pageMetadata } from "@/components/seo-landing";
import { dmarcianVs as page } from "@/content/vs-pages";

export const metadata = pageMetadata(
  "MailDNSCheck vs dmarcian",
  "Compare MailDNSCheck and dmarcian on pricing, domain limits, free domain checks, DNS change alerts, and white-label reports for agencies and MSPs.",
  "/vs/dmarcian",
);


export default function Page() {
  return <VsLanding page={page} />;
}
