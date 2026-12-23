"use client";

import { FormEvent, useState } from "react";

export function SettingsForm({
  alertEmail,
  alertWebhookUrl,
  whiteLabel,
  plan,
}: {
  alertEmail: boolean;
  alertWebhookUrl: string;
  whiteLabel: boolean;
  plan: string;
}) {
  const [emailOn, setEmailOn] = useState(alertEmail);
  const [webhook, setWebhook] = useState(alertWebhookUrl);
  const [label, setLabel] = useState(whiteLabel);
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/settings", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ alertEmail: emailOn, alertWebhookUrl: webhook, whiteLabel: label }),
    });
    setMessage(response.ok ? "Saved" : "Could not save settings");
  }

  return (
    <form onSubmit={onSubmit} className="card p-5 grid gap-3">
      <h2 className="font-semibold">Notifications</h2>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={emailOn} onChange={(e) => setEmailOn(e.target.checked)} />
        Email alerts
      </label>
      <input className="input" value={webhook} onChange={(e) => setWebhook(e.target.value)} placeholder="Slack, Discord, or generic webhook URL" />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={label} onChange={(e) => setLabel(e.target.checked)} disabled={plan !== "AGENCY" && plan !== "MSP"} />
        White-label share reports (Agency / MSP)
      </label>
      <button className="btn btn-primary w-fit" type="submit">Save</button>
      {message ? <p className="text-sm muted">{message}</p> : null}
    </form>
  );
}
