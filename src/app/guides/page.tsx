import Link from "next/link";
import { GUIDES } from "@/lib/seo";

export const metadata = { title: "DMARC, SPF & DKIM setup guides" };

export default function GuidesIndex() {
  return (
    <div className="container-dg py-14">
      <h1 className="text-4xl font-semibold">Platform setup guides</h1>
      <p className="muted mt-3">Copy-paste authentication setup for the mailbox providers and ESPs that actually send your mail.</p>
      <div className="grid md:grid-cols-2 gap-3 mt-8">
        {GUIDES.map((guide) => (
          <Link key={guide.slug} href={`/guides/${guide.slug}`} className="card p-4">
            <div className="font-medium">{guide.platform}</div>
            <div className="text-sm muted mt-1">{guide.title}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
