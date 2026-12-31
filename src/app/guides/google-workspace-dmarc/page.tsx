import { FixGuide } from "@/components/fix-guide";
import { pageMetadata } from "@/components/seo-landing";
import { googleWorkspaceGuide as guide } from "@/content/fix-guides";


export const metadata = pageMetadata(guide.title, "Step-by-step Google Workspace SPF, DKIM, and DMARC setup: copy-paste DNS records, enabling DKIM in the Admin console, and a free live domain check.", "/guides/google-workspace-dmarc");

export default function Page() {
  return <FixGuide guide={guide} />;
}
