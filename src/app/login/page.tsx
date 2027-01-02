import { pageMetadata } from "@/components/seo-landing";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata(
  "Log in",
  "Log in to your MailDNSCheck dashboard to manage monitored domains, review DMARC reports, and update alert settings.",
  "/login",
);

export default function LoginPage() {
  return (
    <div className="container-dg py-14">
      <h1 className="text-3xl font-semibold mb-6">Log in</h1>
      <Suspense>
        <AuthForm mode="login" />
      </Suspense>
    </div>
  );
}
