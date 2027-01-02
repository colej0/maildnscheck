import { Suspense } from "react";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { pageMetadata } from "@/components/seo-landing";
import { PLANS } from "@/lib/plans";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata(
  "Sign up",
  "Create a free MailDNSCheck account to monitor one domain with daily SPF, DKIM, DMARC, blacklist, and SSL checks and email alerts. No credit card required.",
  "/signup",
);

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string; interval?: string; next?: string }>;
}) {
  const params = await searchParams;
  const planId = (params.plan || "").toUpperCase();
  const plan = PLANS.find((item) => item.id === planId && item.id !== "FREE");
  const intervalFromNext = /interval=year(&|$)/.test(params.next || "") ? "year" : "month";
  const annual = (params.interval || intervalFromNext) === "year";

  return (
    <div className="container-dg py-14">
      {plan ? (
        <>
          <h1 className="text-3xl font-semibold mb-2">Create your account to continue to {plan.name}</h1>
          <p className="muted mb-4">
            Selected plan: <strong className="text-[var(--text)]">{plan.name}</strong>{" "}
            {annual ? `$${plan.annualTotal}/year (billed annually)` : `$${plan.monthly}/mo`} · {plan.domains} domains.
            You&apos;ll continue to secure Stripe checkout after creating your account.
          </p>
          <p className="text-sm muted mb-6">
            Changed your mind? <Link href="/pricing" className="underline underline-offset-4">Compare plans</Link> or{" "}
            <Link href="/signup" className="underline underline-offset-4">start on the free plan</Link>.
          </p>
        </>
      ) : (
        <>
          <h1 className="text-3xl font-semibold mb-2">Start monitoring free</h1>
          <p className="muted mb-6">One domain, daily checks, and email alerts. No credit card.</p>
        </>
      )}
      <Suspense>
        <AuthForm mode="signup" />
      </Suspense>
    </div>
  );
}
