import { FixGuide } from "@/components/fix-guide";
import { pageMetadata } from "@/components/seo-landing";
import { dmarcQuarantineGuide as guide } from "@/content/fix-guides";


export const metadata = pageMetadata(guide.title, "Safely move DMARC from p=none to p=quarantine and p=reject: review reports, fix alignment, test enforcement with t=y, and copy-paste policy records.", "/guides/dmarc-quarantine-to-reject");

export default function Page() {
  return <FixGuide guide={guide} />;
}
