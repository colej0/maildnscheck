import { mapPool } from "./dns";
import type { DnsResolver, MxResult } from "./types";

const PROVIDERS: Array<{ id: string; name: string; patterns: RegExp[] }> = [
  { id: "google", name: "Google Workspace", patterns: [/google\.com$/i, /googlemail\.com$/i, /smtp\.google\.com$/i] },
  { id: "microsoft", name: "Microsoft 365", patterns: [/outlook\.com$/i, /protection\.outlook\.com$/i, /olc\.protection\.outlook\.com$/i] },
  { id: "proton", name: "Proton Mail", patterns: [/protonmail\.ch$/i, /proton\.me$/i] },
  { id: "zoho", name: "Zoho Mail", patterns: [/zoho\.com$/i, /zoho\.eu$/i, /zohomail\.com$/i] },
  { id: "fastmail", name: "Fastmail", patterns: [/messagingengine\.com$/i, /fastmail\.com$/i] },
  { id: "icloud", name: "iCloud Mail", patterns: [/icloud\.com$/i, /me\.com$/i] },
  { id: "yahoo", name: "Yahoo Mail", patterns: [/yahoodns\.net$/i, /yahoo\.com$/i] },
  { id: "amazon", name: "Amazon SES / WorkMail", patterns: [/amazonaws\.com$/i, /awsapps\.com$/i] },
  { id: "mimecast", name: "Mimecast", patterns: [/mimecast\.com$/i] },
  { id: "proofpoint", name: "Proofpoint", patterns: [/pphosted\.com$/i, /ppe-hosted\.com$/i] },
  { id: "barracuda", name: "Barracuda", patterns: [/barracudanetworks\.com$/i] },
  { id: "godaddy", name: "GoDaddy", patterns: [/secureserver\.net$/i] },
  { id: "ionos", name: "IONOS", patterns: [/ionos\.com$/i, /1and1\.com$/i] },
  { id: "ovh", name: "OVH", patterns: [/ovh\.net$/i] },
  { id: "yandex", name: "Yandex", patterns: [/yandex\.net$/i, /yandex\.ru$/i] },
];

export function detectMailProvider(exchanges: string[]): { id: string; name: string } | null {
  for (const exchange of exchanges) {
    const host = exchange.replace(/\.$/, "").toLowerCase();
    for (const provider of PROVIDERS) {
      if (provider.patterns.some((pattern) => pattern.test(host))) {
        return { id: provider.id, name: provider.name };
      }
    }
  }
  return null;
}

export async function inspectMx(domain: string, resolver: DnsResolver): Promise<MxResult> {
  const mx = await resolver.resolveMx(domain);
  const hosts = await mapPool(
    mx.sort((a, b) => a.priority - b.priority),
    6,
    async (entry) => {
      const exchange = entry.exchange.replace(/\.$/, "");
      const [ipv4, ipv6] = await Promise.all([resolver.resolve4(exchange), resolver.resolve6(exchange)]);
      return { exchange, priority: entry.priority, ipv4, ipv6 };
    },
  );
  const provider = detectMailProvider(hosts.map((host) => host.exchange));
  return {
    present: hosts.length > 0,
    hosts,
    provider: provider?.name ?? null,
    providerId: provider?.id ?? null,
  };
}
