import { FixGuide } from "@/components/fix-guide";
import { pageMetadata } from "@/components/seo-landing";
import { fixSpfPermerrorGuide as guide } from "@/content/fix-guides";


export const metadata = pageMetadata(guide.title, "Fix SPF PermError caused by more than 10 DNS lookups, multiple SPF records, or syntax errors. Step-by-step cleanup with a free live SPF lookup count.", "/guides/fix-spf-permerror");

export default function Page() {
  return <FixGuide guide={guide} />;
}
