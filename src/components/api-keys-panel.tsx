"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";

type ApiKeyRow = {
  id: string;
  name: string;
  keyPrefix: string;
  lastUsedAt: string | null;
  createdAt: string;
};

function fmt(value: string | null) {
  return value ? value.slice(0, 16).replace("T", " ") : "Never";
}

export function ApiKeysPanel({ plan }: { plan: string }) {
  const isMsp = plan === "MSP";
  const [keys, setKeys] = useState<ApiKeyRow[]>([]);
  const [name, setName] = useState("");
  const [newKey, setNewKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    const response = await fetch("/api/keys", { cache: "no-store" });
    if (!response.ok) return;
    const data = await response.json();
    setKeys(data.keys ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function create(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    const response = await fetch("/api/keys", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name }),
    });
    const data = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) {
      setMessage(data.error || "Could not create API key");
      return;
    }
    setNewKey(data.key);
    setCopied(false);
    setName("");
    void load();
  }

  async function revoke(id: string) {
    if (!window.confirm("Revoke this API key? Any integration using it will stop working.")) return;
    const response = await fetch(`/api/keys/${encodeURIComponent(id)}`, { method: "DELETE" });
    if (!response.ok) {
      setMessage("Could not revoke API key");
      return;
    }
    setMessage("API key revoked");
    void load();
  }

  const curl = `curl -H "Authorization: Bearer ${newKey ?? "mdc_live_YOUR_API_KEY"}" \\\n  "https://maildnscheck.com/api/v1/check?domain=example.com"`;

  return (
    <section className="card p-5 grid gap-4" id="api-keys">
      <div>
        <h2 className="font-semibold">API Keys</h2>
        <p className="muted text-sm mt-1">
          Programmatic access to <span className="mono">GET /api/v1/check</span> for SPF, DKIM, DMARC, MX, and blacklist results. Included on the MSP plan.
        </p>
      </div>

      {!isMsp ? (
        <div className="grid gap-3">
          <p className="text-sm">
            REST API access is available on the <strong>MSP plan ($149/mo or $1,500/yr)</strong>. Your current plan is {plan}.
          </p>
          <Link prefetch={false} href="/pricing" className="btn btn-primary w-fit text-sm">Upgrade to MSP</Link>
        </div>
      ) : (
        <form onSubmit={create} className="flex flex-col sm:flex-row gap-2">
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Key name (e.g. PSA ticketing sync)"
            maxLength={60}
            aria-label="API key name"
          />
          <button className="btn btn-primary whitespace-nowrap" type="submit" disabled={busy}>
            {busy ? "Generating…" : "Generate API key"}
          </button>
        </form>
      )}

      {newKey ? (
        <div className="card p-4 grid gap-2 border-[var(--accent)]">
          <div className="text-sm font-semibold">Your new API key</div>
          <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
            <code className="mono text-sm break-all flex-1">{newKey}</code>
            <button
              type="button"
              className="btn btn-ghost text-xs w-fit"
              onClick={async () => {
                await navigator.clipboard.writeText(newKey);
                setCopied(true);
              }}
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="muted text-xs">Copy it now. For security, it is shown only once and cannot be recovered.</p>
        </div>
      ) : null}

      {message ? <p className="text-sm muted">{message}</p> : null}

      {keys.length > 0 ? (
        <div tabIndex={0} role="region" aria-label="API keys" className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left muted">
              <tr>
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 pr-3">Key</th>
                <th className="py-2 pr-3">Created</th>
                <th className="py-2 pr-3">Last used</th>
                <th className="py-2" scope="col"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {keys.map((key) => (
                <tr key={key.id} className="border-t border-[var(--line)]">
                  <td className="py-2 pr-3">{key.name}</td>
                  <td className="py-2 pr-3 mono">{key.keyPrefix}…</td>
                  <td className="py-2 pr-3 muted">{fmt(key.createdAt)}</td>
                  <td className="py-2 pr-3 muted">{fmt(key.lastUsedAt)}</td>
                  <td className="py-2 text-right">
                    <button type="button" className="btn btn-ghost text-xs" onClick={() => revoke(key.id)}>Revoke</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : isMsp ? (
        <p className="muted text-sm">No active API keys yet.</p>
      ) : null}

      {isMsp ? (
        <div>
          <div className="text-sm font-semibold">Example request</div>
          <pre tabIndex={0} role="region" aria-label="API key example request" className="mono text-xs mt-2 overflow-x-auto whitespace-pre">{curl}</pre>
          <p className="muted text-xs mt-2">
            Optional <span className="mono">&amp;selector=</span> checks a specific DKIM selector. See <Link prefetch={false} href="/support#rest-api" className="underline underline-offset-4">REST API docs</Link>.
          </p>
        </div>
      ) : null}
    </section>
  );
}
