"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function DomainActions({ id, shareToken }: { id: string; shareToken: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function recheck() {
    setBusy(true);
    await fetch(`/api/domains/${id}/check`, { method: "POST" });
    setBusy(false);
    router.refresh();
  }

  async function remove() {
    if (!confirm("Remove this domain from monitoring?")) return;
    await fetch(`/api/domains/${id}`, { method: "DELETE" });
    router.push("/app");
    router.refresh();
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button className="btn btn-primary" type="button" onClick={recheck} disabled={busy}>{busy ? "Checking…" : "Check now"}</button>
      <a className="btn btn-ghost" href={`/report/${shareToken}`} target="_blank" rel="noreferrer">Open share report</a>
      <button className="btn btn-ghost" type="button" onClick={remove}>Remove</button>
    </div>
  );
}
