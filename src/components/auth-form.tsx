"use client";

import { FormEvent, useState } from "react";
import { useSearchParams } from "next/navigation";
import { safeInternalPath } from "@/lib/safe-redirect";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    const response = await fetch(mode === "signup" ? "/api/auth/signup" : "/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password, domain: params.get("domain") }),
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      setMessage(data.error || "Request failed");
      return;
    }
    const next = params.get("next");
    const plan = (params.get("plan") || "").toLowerCase();
    const paidPlan = plan === "starter" || plan === "agency" || plan === "msp";
    // Paid-plan buttons link here with ?plan=. If next is missing, continue to checkout
    // instead of dropping the buyer on the free dashboard.
    const fallback = paidPlan ? `/checkout/start?plan=${plan}` : undefined;
    window.location.assign(safeInternalPath(next, fallback));
  }

  async function sendMagic() {
    setBusy(true);
    setMessage(null);
    const response = await fetch("/api/auth/magic-link", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await response.json();
    setBusy(false);
    setMessage(data.message || data.error || "Check your email");
  }

  return (
    <form onSubmit={onSubmit} className="card p-6 grid gap-3 max-w-md">
      <div className="grid gap-1">
        <label htmlFor="auth-email" className="text-sm font-medium">Email</label>
        <input id="auth-email" name="email" className="input" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="grid gap-1">
        <label htmlFor="auth-password" className="text-sm font-medium">Password</label>
        <input id="auth-password" name="password" className="input" type="password" required minLength={8} autoComplete={mode === "signup" ? "new-password" : "current-password"} placeholder="8+ characters" value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      <button className="btn btn-primary" disabled={busy} type="submit">{mode === "signup" ? "Create account" : "Log in"}</button>
      <button className="btn btn-ghost" disabled={busy || !email} type="button" onClick={sendMagic}>Email me a magic link</button>
      {message ? <p className="text-sm muted">{message}</p> : null}
    </form>
  );
}
