"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function DomainGrader({
  placeholder = "yourcompany.com",
  cta = "Grade domain",
  showSelector = false,
  toolPath,
}: {
  placeholder?: string;
  cta?: string;
  showSelector?: boolean;
  toolPath?: string;
}) {
  const router = useRouter();
  const [domain, setDomain] = useState("");
  const [selector, setSelector] = useState("");

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const value = domain.trim();
    if (!value) return;
    const params = new URLSearchParams();
    if (selector.trim()) params.set("selector", selector.trim());
    if (toolPath) params.set("from", toolPath);
    const query = params.toString();
    router.push(`/check/${encodeURIComponent(value)}${query ? `?${query}` : ""}`);
  }

  return (
    <form onSubmit={onSubmit} className="card p-3 flex flex-col sm:flex-row gap-2">
      <input
        className="input"
        value={domain}
        onChange={(event) => setDomain(event.target.value)}
        placeholder={placeholder}
        aria-label="Domain"
        autoCapitalize="none"
        autoCorrect="off"
      />
      {showSelector ? (
        <input
          className="input sm:max-w-44"
          value={selector}
          onChange={(event) => setSelector(event.target.value)}
          placeholder="DKIM selector"
          aria-label="Custom DKIM selector"
        />
      ) : null}
      <button className="btn btn-primary whitespace-nowrap" type="submit">{cta}</button>
    </form>
  );
}
