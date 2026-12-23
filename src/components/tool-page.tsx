import { DomainGrader } from "@/components/domain-grader";
import { JsonLd } from "@/components/json-ld";

export function ToolPage({
  title,
  description,
  path,
  showSelector = false,
  bullets,
}: {
  title: string;
  description: string;
  path: string;
  showSelector?: boolean;
  bullets: string[];
}) {
  return (
    <div className="container-dg py-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: title,
          url: path,
          applicationCategory: "UtilitiesApplication",
        }}
      />
      <h1 className="text-4xl font-semibold">{title}</h1>
      <p className="muted mt-3 max-w-2xl">{description}</p>
      <div className="mt-8 max-w-2xl">
        <DomainGrader showSelector={showSelector} cta="Check now" toolPath={path} />
      </div>
      <ul className="mt-8 grid gap-2 muted">
        {bullets.map((bullet) => <li key={bullet}>• {bullet}</li>)}
      </ul>
    </div>
  );
}
