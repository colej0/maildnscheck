import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PLAN_LIMITS } from "@/lib/plans";
import { AddDomainForm } from "@/components/add-domain-form";
import { isDatabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  if (!isDatabaseConfigured()) {
    return <div className="container-dg py-14"><div className="card p-6">DATABASE_URL is not configured. Public tools still work.</div></div>;
  }
  const user = await requireUser();
  if (!user) redirect("/login");
  const domains = await prisma.domain.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  const alerts = await prisma.alertEvent.findMany({
    where: { domain: { userId: user.id } },
    include: { domain: true },
    orderBy: { createdAt: "desc" },
    take: 8,
  });
  const limit = PLAN_LIMITS[user.plan];

  return (
    <div className="container-dg py-10 grid gap-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Monitored domains</h1>
          <p className="muted mt-1">{user.email} · {user.plan} plan · {domains.length}/{limit} domains</p>
        </div>
        <div className="flex gap-2">
          {user.plan === "FREE" ? <Link href="/pricing" className="btn btn-primary">Upgrade</Link> : null}
          <Link href="/app/settings" className="btn btn-ghost">Settings</Link>
        </div>
      </div>
      <AddDomainForm remaining={Math.max(0, limit - domains.length)} />
      <div tabIndex={0} role="region" aria-label="Monitored domains" className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left muted">
            <tr>
              <th className="p-3">Domain</th>
              <th className="p-3">Score</th>
              <th className="p-3">DMARC</th>
              <th className="p-3">SPF</th>
              <th className="p-3">Blacklist</th>
              <th className="p-3">SSL days</th>
              <th className="p-3">Last check</th>
            </tr>
          </thead>
          <tbody>
            {domains.length === 0 ? (
              <tr><td className="p-4 muted" colSpan={7}>No domains yet. Add one to start 24/7 monitoring.</td></tr>
            ) : domains.map((domain) => {
              const days = domain.sslExpiresAt ? Math.floor((domain.sslExpiresAt.getTime() - Date.now()) / 86400000) : null;
              return (
                <tr key={domain.id} className="border-t border-[var(--line)]">
                  <td className="p-3"><Link href={`/app/domains/${domain.id}`} className="font-medium">{domain.hostname}</Link></td>
                  <td className="p-3">{domain.score ?? "—"}</td>
                  <td className="p-3">{domain.dmarcPolicy ?? "—"}</td>
                  <td className="p-3">{domain.spfLookups ?? "—"}/10</td>
                  <td className="p-3">{domain.blacklisted ? "Listed" : "Clear"}</td>
                  <td className="p-3">{days ?? "—"}</td>
                  <td className="p-3 muted">{domain.lastCheckedAt ? domain.lastCheckedAt.toISOString().slice(0, 16).replace("T", " ") : "Never"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <section className="card p-5">
        <h2 className="font-semibold mb-3">Recent alerts</h2>
        {alerts.length === 0 ? <p className="muted text-sm">No alerts yet.</p> : (
          <ul className="grid gap-2 text-sm">
            {alerts.map((alert) => (
              <li key={alert.id}><span className="muted">{alert.createdAt.toISOString().slice(0, 16).replace("T", " ")}</span> · {alert.domain.hostname} · {alert.message}</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
