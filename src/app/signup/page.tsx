import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "Sign up" };

export default function SignupPage() {
  return (
    <div className="container-dg py-14">
      <h1 className="text-3xl font-semibold mb-2">Start monitoring free</h1>
      <p className="muted mb-6">One domain, daily checks, and email alerts. No credit card.</p>
      <Suspense>
        <AuthForm mode="signup" />
      </Suspense>
    </div>
  );
}
