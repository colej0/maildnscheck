import { FixGuide } from "@/components/fix-guide";
import { pageMetadata } from "@/components/seo-landing";
import { shopifyGuide as guide } from "@/content/fix-guides";


export const metadata = pageMetadata(guide.title, "Fix Shopify email authentication for order notifications and Shopify Email: authenticate your sender domain, publish DKIM CNAMEs, keep one SPF record, and add DMARC.", "/guides/shopify-email-dmarc");

export default function Page() {
  return <FixGuide guide={guide} />;
}
