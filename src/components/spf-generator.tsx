"use client";

import { useEffect, useMemo, useState } from "react";
import { CopyButton } from "@/components/copy-button";

const PROVIDERS = [
  { id: "google", label: "Google Workspace", include: "_spf.google.com" },
  { id: "microsoft", label: "Microsoft 365", include: "spf.protection.outlook.com" },
  { id: "resend", label: "Resend", include: "amazonses.com" },
  { id: "sendgrid", label: "SendGrid", include: "sendgrid.net" },
  { id: "postmark", label: "Postmark", include: "spf.mtasv.net" },
  { id: "mailgun", label: "Mailgun", include: "mailgun.org" },
  { id: "ses", label: "Amazon SES", include: "amazonses.com" },
] as const;

type Term = { kind: "include" | "redirect" | "a" | "mx" | "ptr" | "exists" | "other"; value: string };

function parseTerms(record: string): Term[] {
  const terms: Term[] = [];
  for (const raw of record.trim().split(/\s+/).slice(1)) {
    const token = raw.replace(/^[+\-~?]/, "");
    const lower = token.toLowerCase();
    if (lower.startsWith("include:")) terms.push({ kind: "include", value: lower.slice(8) });
    else if (lower.startsWith("redirect=")) terms.push({ kind: "redirect", value: lower.slice(9) });
    else if (lower.startsWith("exp=")) continue;
    else if (lower === "a" || lower.startsWith("a:") || lower.startsWith("a/")) terms.push({ kind: "a", value: "" });
    else if (lower === "mx" || lower.startsWith("mx:") || lower.startsWith("mx/")) terms.push({ kind: "mx", value: "" });
    else if (lower === "ptr" || lower.startsWith("ptr:")) terms.push({ kind: "ptr", value: "" });
    else if (lower.startsWith("exists:")) terms.push({ kind: "exists", value: "" });
    else terms.push({ kind: "other", value: lower });
  }
  return terms;
}

async function fetchSpf(domain: string): Promise<string | null> {
  const res = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=TXT`, {
    headers: { accept: "application/dns-json" },
  });
  if (!res.ok) throw new Error("DNS lookup failed");
  const data = (await res.json()) as { Answer?: Array<{ type: number; data: string }> };
  for (const answer of data.Answer ?? []) {
    if (answer.type !== 16) continue;
    const txt = answer.data.replace(/"\s+"/g, "").replace(/^"|"$/g, "");
    if (/^v=spf1(\s|$)/i.test(txt.trim())) return txt.trim();
  }
  return null;
}

async function countLookups(record: string, domainForMacros: string): Promise<number> {
  const seen = new Set<string>();
  async function walk(rec: string, depth: number): Promise<number> {
    let total = 0;
    for (const term of parseTerms(rec)) {
      if (term.kind === "other") continue;
      total += 1;
      if ((term.kind === "include" || term.kind === "redirect") && depth < 10) {
        const target = term.value.replace(/%\{d\}/gi, domainForMacros);
        if (!target || seen.has(target)) continue;
        seen.add(target);
        const nested = await fetchSpf(target).catch(() => null);
        if (nested) total += await walk(nested, depth + 1);
      }
    }
    return total;
  }
  return walk(record, 0);
}

export function SpfGenerator() {
  const [domain, setDomain] = useState("yourdomain.com");
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [customIncludes, setCustomIncludes] = useState("");
  const [customIps, setCustomIps] = useState("");
  const [useMx, setUseMx] = useState(false);
  const [useA, setUseA] = useState(false);
  const [all, setAll] = useState<"~all" | "-all">("~all");
  const [lookups, setLookups] = useState<{ record: string; count: number | null; failed: boolean } | null>(null);

  const record = useMemo(() => {
    const parts = ["v=spf1"];
    if (useA) parts.push("a");
    if (useMx) parts.push("mx");
    const includes = new Set<string>();
    for (const p of PROVIDERS) if (selected[p.id]) includes.add(p.include);
    for (const c of customIncludes.split(/[,\s]+/)) {
      const v = c.trim().toLowerCase().replace(/^include:/, "");
      if (v) includes.add(v);
    }
    for (const inc of includes) parts.push(`include:${inc}`);
    for (const ip of customIps.split(/[,\s]+/)) {
      const v = ip.trim().toLowerCase().replace(/^ip4:/, "").replace(/^ip6:/, "");
      if (!v) continue;
      parts.push(v.includes(":") ? `ip6:${v}` : `ip4:${v}`);
    }
    parts.push(all);
    return parts.join(" ");
  }, [selected, customIncludes, customIps, useMx, useA, all]);

  const directLookups = useMemo(() => parseTerms(record).filter((t) => t.kind !== "other").length, [record]);

  useEffect(() => {
    let cancelled = false;
    const d = domain.trim().toLowerCase() || "yourdomain.com";
    const timer = setTimeout(() => {
      countLookups(record, d)
        .then((count) => { if (!cancelled) setLookups({ record, count, failed: false }); })
        .catch(() => { if (!cancelled) setLookups({ record, count: null, failed: true }); });
    }, 400);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [record, domain]);

  const current = lookups && lookups.record === record ? lookups : null;
  const count = current?.count ?? null;
  const over = count !== null ? count > 10 : directLookups > 10;

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <div className="card p-5 grid gap-4">
        <label className="grid gap-1 text-sm">
          <span className="font-medium">Domain (used to resolve macros and label the record)</span>
          <input className="input" value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="yourdomain.com" aria-label="Domain" autoCapitalize="none" />
        </label>
        <fieldset className="grid gap-2 text-sm">
          <legend className="font-medium mb-1">Services that send mail for this domain</legend>
          <div className="grid sm:grid-cols-2 gap-2">
            {PROVIDERS.map((p) => (
              <label key={p.id} className="flex items-center gap-2 card px-3 py-2 cursor-pointer">
                <input type="checkbox" checked={Boolean(selected[p.id])} onChange={(e) => setSelected((s) => ({ ...s, [p.id]: e.target.checked }))} />
                <span>{p.label}</span>
              </label>
            ))}
          </div>
          <p className="muted text-xs">Resend sends through Amazon SES infrastructure and uses the same include, so selecting both adds it once. Always confirm the include your provider shows in its setup instructions.</p>
        </fieldset>
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={useMx} onChange={(e) => setUseMx(e.target.checked)} /> Allow the domain&apos;s MX servers (mx)</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={useA} onChange={(e) => setUseA(e.target.checked)} /> Allow the domain&apos;s A record (a)</label>
        </div>
        <label className="grid gap-1 text-sm">
          <span className="font-medium">Custom include domains</span>
          <input className="input" value={customIncludes} onChange={(e) => setCustomIncludes(e.target.value)} placeholder="include:example.net, _spf.other.com" autoCapitalize="none" />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-medium">Custom IP addresses (IPv4 or IPv6, CIDR allowed)</span>
          <input className="input" value={customIps} onChange={(e) => setCustomIps(e.target.value)} placeholder="192.0.2.10, 198.51.100.0/24" autoCapitalize="none" />
        </label>
        <fieldset className="grid gap-2 text-sm">
          <legend className="font-medium mb-1">Enforcement for other servers</legend>
          <div className="flex flex-wrap gap-2">
            {(["~all", "-all"] as const).map((q) => (
              <label key={q} className={`btn text-sm ${all === q ? "btn-primary" : "btn-ghost"}`}>
                <input type="radio" name="spf-all" className="sr-only" checked={all === q} onChange={() => setAll(q)} />
                {q} {q === "~all" ? "(softfail)" : "(hard fail)"}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="grid gap-4 content-start">
        <div className="card p-5">
          <div className="text-sm muted">Publish this as a TXT record on {domain.trim() || "yourdomain.com"}</div>
          <div className="flex items-center justify-between gap-2 mt-3 text-sm muted"><span>Value</span><CopyButton value={record} /></div>
          <div className="mono mt-1 break-all rounded-lg bg-[#0b1626] border border-[var(--line)] p-3 text-sm" data-testid="spf-output">{record}</div>
          <div className={`mt-4 text-sm ${over ? "text-[var(--danger)]" : "muted"}`} data-testid="spf-lookups">
            {current === null ? (
              <span>Counting DNS lookups… (direct lookups so far: {directLookups})</span>
            ) : count !== null ? (
              <span>Estimated DNS lookups: <strong>{count}</strong> of 10 allowed by RFC 7208{over ? ". Over the limit: receivers will return SPF permerror. Remove unused includes." : "."}</span>
            ) : (
              <span>Direct DNS lookups: <strong>{directLookups}</strong> of 10. Nested lookups inside includes could not be counted right now.</span>
            )}
          </div>
        </div>
        <p className="muted text-xs">A domain must publish only one SPF record. If one already exists, edit it instead of adding a second. Lookup counts include nested include and redirect records, resolved live over DNS.</p>
      </div>
    </div>
  );
}
