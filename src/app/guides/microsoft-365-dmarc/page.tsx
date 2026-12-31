import { FixGuide } from "@/components/fix-guide";
import { pageMetadata } from "@/components/seo-landing";
import { microsoft365Guide as guide } from "@/content/fix-guides";


export const metadata = pageMetadata(guide.title, "Set up SPF, DKIM, and DMARC for Microsoft 365 with the exact SPF include, both DKIM CNAME records, a starter DMARC record, and a free live domain check.", "/guides/microsoft-365-dmarc");

export default function Page() {
  return <FixGuide guide={guide} />;
}
