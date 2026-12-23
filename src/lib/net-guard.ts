import { lookup, type LookupAddress, type LookupOptions } from "node:dns";
import { isIP, type LookupFunction } from "node:net";
import { promisify } from "node:util";

const lookupAsync = promisify(lookup) as (
  hostname: string,
  options: LookupOptions & { all: true },
) => Promise<LookupAddress[]>;

const BLOCKED_HOSTS = new Set([
  "localhost",
  "metadata.google.internal",
  "metadata.google.com",
  "instance-data",
]);

export function isPrivateIp(ip: string): boolean {
  const value = ip.toLowerCase().replace(/^\[|\]$/g, "");
  if (!isIP(value)) return true;
  if (value === "::1" || value === "0.0.0.0" || value === "::") return true;
  if (value.startsWith("127.") || value.startsWith("10.") || value.startsWith("192.168.") || value.startsWith("169.254.") || value.startsWith("0.")) {
    return true;
  }
  const mapped = value.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return isPrivateIp(mapped[1]);
  const octets = value.split(".").map(Number);
  if (octets.length === 4 && octets.every((part) => Number.isInteger(part))) {
    if (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) return true;
    if (octets[0] === 100 && octets[1] >= 64 && octets[1] <= 127) return true;
  }
  if (value.startsWith("fc") || value.startsWith("fd") || value.startsWith("fe80:")) return true;
  return false;
}

export function isBlockedHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  if (!host) return true;
  if (BLOCKED_HOSTS.has(host)) return true;
  if (host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".lan")) {
    return true;
  }
  if (isIP(host) && isPrivateIp(host)) return true;
  return false;
}

export async function resolvePublicAddresses(hostname: string): Promise<string[]> {
  if (isBlockedHostname(hostname)) {
    throw new Error("Host is not allowed");
  }
  if (isIP(hostname)) {
    if (isPrivateIp(hostname)) throw new Error("Host resolves to a private address");
    return [hostname];
  }
  const results = await lookupAsync(hostname, { all: true, verbatim: true });
  const addresses = [...new Set(results.map((entry) => entry.address))];
  if (addresses.length === 0 || addresses.some((address) => isPrivateIp(address))) {
    throw new Error("Host resolves to a private address");
  }
  return addresses;
}

export async function assertPublicHostname(hostname: string): Promise<void> {
  await resolvePublicAddresses(hostname);
}

export function createPinnedLookup(ip: string): LookupFunction {
  const family = ip.includes(":") ? 6 : 4;
  const pinned = ((
    _hostname: string,
    options: unknown,
    callback?: (err: NodeJS.ErrnoException | null, address: string | LookupAddress[], family?: number) => void,
  ) => {
    const cb = (typeof options === "function" ? options : callback) as (
      err: NodeJS.ErrnoException | null,
      address: string | LookupAddress[],
      family?: number,
    ) => void;
    const wantsAll = Boolean(options && typeof options === "object" && "all" in options && (options as { all?: boolean }).all);
    if (wantsAll) {
      cb(null, [{ address: ip, family }]);
      return;
    }
    cb(null, ip, family);
  }) as LookupFunction;
  return pinned;
}

export function normalizeRemoteAddress(address: string | undefined): string {
  return (address ?? "").toLowerCase().replace(/^::ffff:/, "");
}

export async function assertPublicHttpsUrl(raw: string): Promise<URL> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("Enter a valid HTTPS webhook URL");
  }
  if (url.protocol !== "https:") {
    throw new Error("Webhook URLs must use HTTPS");
  }
  if (url.username || url.password) {
    throw new Error("Webhook URLs cannot include credentials");
  }
  await assertPublicHostname(url.hostname);
  return url;
}
