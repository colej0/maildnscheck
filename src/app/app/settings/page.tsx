import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { configState, isStripeConfigured } from "@/lib/env";
import { SettingsForm } from "@/components/settings-form";
import { ApiKeysPanel } from "@/components/api-keys-panel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireUser();
  if (!user) redirect("/login");
  const config = configState();
  return (
    <div className="container-dg py-10 grid gap-6 max-w-2xl">
      <h1 className="text-3xl font-semibold">Settings</h1>
      <SettingsForm
        alertEmail={user.alertEmail}
        alertWebhookUrl={user.alertWebhookUrl ?? ""}
        whiteLabel={user.whiteLabel}
        plan={user.plan}
      />
      <ApiKeysPanel plan={user.plan} />
      <div className="card p-5">
        <h2 className="font-semibold">Billing</h2>
        {isStripeConfigured() ? (
          <form action="/api/billing/portal" method="post" className="mt-3">
            <button className="btn btn-primary" type="submit">Open Stripe customer portal</button>
          </form>
        ) : (
          <p className="muted text-sm mt-2">Stripe is not configured. Checkout and the customer portal stay disabled until STRIPE_SECRET_KEY is set. The rest of MailDNSCheck continues to work.</p>
        )}
      </div>
      <div className="card p-5 text-sm">
        <h2 className="font-semibold mb-2">Configuration state</h2>
        <ul className="grid gap-1 muted">
          <li>Database: {config.database ? "ready" : "missing DATABASE_URL"}</li>
          <li>Resend: {config.resend ? "ready" : "not configured"}</li>
          <li>Stripe: {config.stripe ? "ready" : "not configured"}</li>
          <li>Cron HMAC: {config.cron ? "ready" : "missing CRON_SECRET"}</li>
        </ul>
      </div>
      <form action="/api/auth/logout" method="post">
        <button className="btn btn-ghost" type="submit">Log out</button>
      </form>
    </div>
  );
}
