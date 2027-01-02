"use client";

import { useMemo, useState } from "react";
import { CopyButton } from "@/components/copy-button";

type Policy = "none" | "quarantine" | "reject";
type Align = "r" | "s";

function cleanDomain(value: string) {
  return value.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^_dmarc\./, "");
}

function cleanEmail(value: string) {
  return value.trim().replace(/^mailto:/i, "");
}

const EMAIL_RE = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;

export function DmarcGenerator() {
  const [domain, setDomain] = useState("");
  const [policy, setPolicy] = useState<Policy>("none");
  const [sp, setSp] = useState<"" | Policy>("");
  const [pct, setPct] = useState("100");
  const [rua, setRua] = useState("");
  const [ruf, setRuf] = useState("");
  const [adkim, setAdkim] = useState<Align>("r");
  const [aspf, setAspf] = useState<Align>("r");

  const { record, host, warnings } = useMemo(() => {
    const parts = ["v=DMARC1", `p=${policy}`];
    if (sp) parts.push(`sp=${sp}`);
    const pctNum = Number(pct);
    if (pct.trim() !== "" && pctNum !== 100) parts.push(`pct=${Math.max(0, Math.min(100, Math.round(pctNum) || 0))}`);
    const ruaList = rua.split(/[,\s]+/).map(cleanEmail).filter(Boolean);
    const rufList = ruf.split(/[,\s]+/).map(cleanEmail).filter(Boolean);
    if (ruaList.length) parts.push(`rua=${ruaList.map((e) => `mailto:${e}`).join(",")}`);
    if (rufList.length) parts.push(`ruf=${rufList.map((e) => `mailto:${e}`).join(",")}`);
    if (adkim === "s") parts.push("adkim=s");
    if (aspf === "s") parts.push("aspf=s");
    const warnings: string[] = [];
    if (!ruaList.length) warnings.push("No rua address: you will not receive aggregate reports, which are how you see who sends mail for your domain.");
    for (const e of [...ruaList, ...rufList]) if (!EMAIL_RE.test(e)) warnings.push(`"${e}" does not look like an email address.`);
    if (policy !== "none" && pct.trim() !== "" && pctNum < 100) warnings.push("pct=" + pctNum + " is deprecated under RFC 9989. Omit pct from new records and use t=y to test a policy.");
    const d = cleanDomain(domain);
    return { record: parts.join("; "), host: `_dmarc.${d || "yourdomain.com"}`, warnings };
  }, [domain, policy, sp, pct, rua, ruf, adkim, aspf]);

  const select = "input";

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <div className="card p-5 grid gap-4">
        <label className="grid gap-1 text-sm">
          <span className="font-medium">Domain</span>
          <input className="input" value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="yourdomain.com" aria-label="Domain" autoCapitalize="none" />
        </label>
        <fieldset className="grid gap-2 text-sm">
          <legend className="font-medium mb-1">Policy (p)</legend>
          <div className="flex flex-wrap gap-2">
            {(["none", "quarantine", "reject"] as Policy[]).map((p) => (
              <label key={p} className={`btn text-sm ${policy === p ? "btn-primary" : "btn-ghost"}`}>
                <input type="radio" name="dmarc-policy" className="sr-only" checked={policy === p} onChange={() => setPolicy(p)} />
                p={p}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="grid gap-1 text-sm">
          <span className="font-medium">Subdomain policy (sp)</span>
          <select className={select} value={sp} onChange={(e) => setSp(e.target.value as "" | Policy)}>
            <option value="">Same as policy (omit sp)</option>
            <option value="none">none</option>
            <option value="quarantine">quarantine</option>
            <option value="reject">reject</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-medium">Legacy percentage (pct, deprecated; leave at 100 to omit it)</span>
          <input className="input" type="number" min={0} max={100} value={pct} onChange={(e) => setPct(e.target.value)} />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-medium">Aggregate report address (rua)</span>
          <input className="input" value={rua} onChange={(e) => setRua(e.target.value)} placeholder="dmarc-reports@yourdomain.com" autoCapitalize="none" />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-medium">Failure report address (ruf, optional)</span>
          <input className="input" value={ruf} onChange={(e) => setRuf(e.target.value)} placeholder="Optional" autoCapitalize="none" />
        </label>
        <div className="grid sm:grid-cols-2 gap-3 text-sm">
          <label className="grid gap-1">
            <span className="font-medium">DKIM alignment (adkim)</span>
            <select className={select} value={adkim} onChange={(e) => setAdkim(e.target.value as Align)}>
              <option value="r">Relaxed (r)</option>
              <option value="s">Strict (s)</option>
            </select>
          </label>
          <label className="grid gap-1">
            <span className="font-medium">SPF alignment (aspf)</span>
            <select className={select} value={aspf} onChange={(e) => setAspf(e.target.value as Align)}>
              <option value="r">Relaxed (r)</option>
              <option value="s">Strict (s)</option>
            </select>
          </label>
        </div>
      </div>

      <div className="grid gap-4 content-start">
        <div className="card p-5">
          <div className="text-sm muted">Publish this as a TXT record</div>
          <dl className="mt-3 grid gap-3 text-sm">
            <div>
              <dt className="muted">Host / name</dt>
              <dd className="mono mt-1 break-all">{host}</dd>
            </div>
            <div>
              <dt className="muted">Type</dt>
              <dd className="mono mt-1">TXT</dd>
            </div>
            <div>
              <dt className="flex items-center justify-between gap-2 muted"><span>Value</span><CopyButton value={record} /></dt>
              <dd className="mono mt-1 break-all rounded-lg bg-[#0b1626] border border-[var(--line)] p-3" data-testid="dmarc-output">{record}</dd>
            </div>
          </dl>
          {warnings.length ? (
            <ul className="mt-4 grid gap-1 text-sm text-[var(--warn)]">
              {warnings.map((w) => <li key={w}>• {w}</li>)}
            </ul>
          ) : null}
        </div>
        <p className="muted text-xs">Some DNS hosts want only <span className="mono">_dmarc</span> in the host field and add the domain automatically. Relaxed alignment is the DMARC default, so it is left out of the record.</p>
      </div>
    </div>
  );
}
