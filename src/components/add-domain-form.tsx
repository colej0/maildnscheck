"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function AddDomainForm({ remaining }: { remaining: number }) {
  const router = useRouter();
  const [hostname, setHostname] = useState("");
  const [bulk, setBulk] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function submit(hosts: string[]) {
    setError(null);
    const response = await fetch("/api/domains", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ hostnames: hosts }),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Could not add domain");
      return;
    }
    setHostname("");
    setBulk("");
    router.refresh();
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    await submit([hostname]);
  }

  return (
    <div className="card p-5 grid gap-4">
      <div className="font-semibold">Add domains · {remaining} slot{remaining === 1 ? "" : "s"} left</div>
      <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-2">
        <input className="input" value={hostname} onChange={(e) => setHostname(e.target.value)} placeholder="clientdomain.com" />
        <button className="btn btn-primary" type="submit">Add & check</button>
      </form>
      <textarea className="input min-h-24" value={bulk} onChange={(e) => setBulk(e.target.value)} placeholder="Bulk paste domains, one per line" />
      <button
        className="btn btn-ghost w-fit"
        type="button"
        onClick={() => submit(bulk.split(/\s+/).map((item) => item.trim()).filter(Boolean))}
      >
        Bulk add
      </button>
      {error ? <p className="text-sm" style={{ color: "var(--danger)" }}>{error}</p> : null}
    </div>
  );
}
