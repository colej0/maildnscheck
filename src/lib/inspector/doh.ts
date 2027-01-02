const DOH_ENDPOINTS = [
  "https://cloudflare-dns.com/dns-query",
  "https://dns.google/resolve",
];

type DohAnswer = { name: string; type: number; TTL: number; data: string };
type DohResponse = { Status: number; Answer?: DohAnswer[] };

const TYPE: Record<string, number> = {
  A: 1,
  NS: 2,
  MX: 15,
  TXT: 16,
  AAAA: 28,
  CAA: 257,
};

function unquoteTxt(data: string): string {
  const parts = data.match(/"([^"]*)"/g);
  if (parts) return parts.map((part) => part.slice(1, -1)).join("");
  return data.replace(/^"|"$/g, "");
}

async function query(name: string, type: keyof typeof TYPE): Promise<DohAnswer[]> {
  const qtype = TYPE[type];
  for (const endpoint of DOH_ENDPOINTS) {
    try {
      const url = `${endpoint}?name=${encodeURIComponent(name)}&type=${type}`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2500);
      const response = await fetch(url, {
        headers: { accept: "application/dns-json" },
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!response.ok) continue;
      const json = (await response.json()) as DohResponse;
      if (json.Status !== 0 && json.Status !== 3) continue;
      return (json.Answer ?? []).filter((answer) => answer.type === qtype);
    } catch {
      continue;
    }
  }
  return [];
}

export async function dohDomainExists(name: string): Promise<boolean | null> {
  for (const endpoint of DOH_ENDPOINTS) {
    try {
      const url = endpoint + "?name=" + encodeURIComponent(name) + "&type=A";
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2500);
      try {
        const response = await fetch(url, { headers: { accept: "application/dns-json" }, signal: controller.signal });
        if (!response.ok) continue;
        const json = (await response.json()) as DohResponse;
        if (json.Status === 0) return true;
        if (json.Status === 3) return false;
      } finally {
        clearTimeout(timer);
      }
    } catch {
      continue;
    }
  }
  return null;
}

export async function dohTxt(name: string): Promise<string[]> {
  return (await query(name, "TXT")).map((answer) => unquoteTxt(answer.data));
}

export async function dohMx(name: string): Promise<Array<{ exchange: string; priority: number }>> {
  return (await query(name, "MX")).map((answer) => {
    const [priority, exchange] = answer.data.split(/\s+/);
    return { priority: Number(priority) || 0, exchange: (exchange ?? "").replace(/\.$/, "") };
  });
}

export async function doh4(name: string): Promise<string[]> {
  return (await query(name, "A")).map((answer) => answer.data);
}

export async function doh6(name: string): Promise<string[]> {
  return (await query(name, "AAAA")).map((answer) => answer.data);
}

export async function dohNs(name: string): Promise<string[]> {
  return (await query(name, "NS")).map((answer) => answer.data.replace(/\.$/, ""));
}

export async function dohCaa(name: string): Promise<Array<{ critical: number; issue?: string; issuewild?: string; iodef?: string }>> {
  return (await query(name, "CAA")).map((answer) => {
    const match = answer.data.match(/^(\d+)\s+(\S+)\s+"?([^"]+)"?$/);
    const critical = Number(match?.[1] ?? 0);
    const tag = match?.[2] ?? "";
    const value = match?.[3] ?? answer.data;
    return {
      critical,
      issue: tag === "issue" ? value : undefined,
      issuewild: tag === "issuewild" ? value : undefined,
      iodef: tag === "iodef" ? value : undefined,
    };
  });
}

export function looksIntercepted(ips: string[]): boolean {
  return ips.length > 0 && ips.every((ip) => ip.startsWith("198.18.") || ip.startsWith("198.19."));
}
