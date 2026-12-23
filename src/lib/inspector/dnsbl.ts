import { promises as dns } from "node:dns";
import { mapPool, withTimeout } from "./dns";
import { doh4 } from "./doh";
import type { DnsblHit, DnsblResult } from "./types";

export const DNSBL_ZONES = [
  { list: "Spamhaus ZEN", zone: "zen.spamhaus.org" },
  { list: "SpamCop", zone: "bl.spamcop.net" },
  { list: "Barracuda", zone: "b.barracudacentral.org" },
  { list: "SORBS", zone: "dnsbl.sorbs.net" },
] as const;

export function reverseIpv4(ip: string): string | null {
  const parts = ip.split(".");
  if (parts.length !== 4 || parts.some((part) => !/^\d+$/.test(part) || Number(part) > 255)) {
    return null;
  }
  return parts.reverse().join(".");
}

async function queryDnsbl(ip: string, zone: string, list: string): Promise<DnsblHit> {
  const reversed = reverseIpv4(ip);
  if (!reversed) {
    return { list, zone, ip, listed: false, response: [], error: "Only IPv4 addresses are checked" };
  }
  const query = `${reversed}.${zone}`;
  try {
    let response: string[] = [];
    try {
      response = await withTimeout(dns.resolve4(query), 2000, "dnsbl");
    } catch {
      response = [];
    }
    if (response.length === 0) {
      response = await doh4(query);
    }
    const blocked = response.some((addr) => addr.startsWith("127.255.255."));
    if (blocked) {
      return { list, zone, ip, listed: false, response, error: "DNSBL query refused or rate-limited" };
    }
    return { list, zone, ip, listed: response.some((addr) => addr.startsWith("127.")), response };
  } catch (error) {
    return {
      list,
      zone,
      ip,
      listed: false,
      response: [],
      error: error instanceof Error ? error.message : "DNSBL lookup failed",
    };
  }
}

export async function inspectDnsbl(ips: string[]): Promise<DnsblResult> {
  const unique = [...new Set(ips.filter((ip) => reverseIpv4(ip)))].slice(0, 8);
  const jobs = unique.flatMap((ip) => DNSBL_ZONES.map((entry) => ({ ip, ...entry })));
  const hits = await mapPool(jobs, 8, (job) => queryDnsbl(job.ip, job.zone, job.list));
  return {
    checkedIps: unique,
    hits,
    listed: hits.some((hit) => hit.listed),
    listsChecked: DNSBL_ZONES.map((entry) => entry.list),
  };
}
