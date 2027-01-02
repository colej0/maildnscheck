import { promises as dns } from "node:dns";
import { doh4, doh6, dohCaa, dohMx, dohNs, dohTxt, dohDomainExists, looksIntercepted } from "./doh";
import type { DnsResolver } from "./types";

const DEFAULT_TIMEOUT_MS = 2000;

export function withTimeout<T>(promise: Promise<T>, ms = DEFAULT_TIMEOUT_MS, label = "dns"): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timeout after ${ms}ms`)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function isNxDomain(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const code = "code" in error ? String((error as { code?: string }).code) : "";
  return code === "ENOTFOUND" || code === "ENODATA" || code === "NXDOMAIN" || code === "SERVFAIL";
}

async function safe<T>(fn: () => Promise<T>, fallback: T, timeoutMs = DEFAULT_TIMEOUT_MS): Promise<T> {
  try {
    return await withTimeout(fn(), timeoutMs);
  } catch (error) {
    if (isNxDomain(error) || (error instanceof Error && error.message.includes("timeout"))) {
      return fallback;
    }
    return fallback;
  }
}

export function joinTxtRecords(records: string[][]): string[] {
  return records.map((chunks) => chunks.join(""));
}

export function createNodeResolver(timeoutMs = DEFAULT_TIMEOUT_MS): DnsResolver {
  return {
    async resolveTxt(name) {
      const records = await safe(() => dns.resolveTxt(name), [] as string[][], timeoutMs);
      const joined = joinTxtRecords(records);
      return joined.length ? joined : dohTxt(name);
    },
    async resolveMx(name) {
      const records = await safe(() => dns.resolveMx(name), [], timeoutMs);
      return records.length ? records : dohMx(name);
    },
    async resolve4(name) {
      const records = await safe(() => dns.resolve4(name), [], timeoutMs);
      if (records.length && !looksIntercepted(records)) return records;
      const fallback = await doh4(name);
      return fallback.length ? fallback : records;
    },
    async resolve6(name) {
      const records = await safe(() => dns.resolve6(name), [], timeoutMs);
      return records.length ? records : doh6(name);
    },
    async resolveNs(name) {
      const records = await safe(() => dns.resolveNs(name), [], timeoutMs);
      return records.length ? records : dohNs(name);
    },
    async domainExists(name) {
      try {
        const addresses = await withTimeout(dns.resolve4(name), timeoutMs);
        if (addresses.length && !looksIntercepted(addresses)) return true;
        return dohDomainExists(name);
      } catch (error) {
        const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
        if (code === "ENODATA") return true;
        // Use DNS response codes to distinguish NXDOMAIN from transient errors.
        return dohDomainExists(name);
      }
    },
    async resolveCaa(name) {
      const records = await safe(() => dns.resolveCaa(name), [], timeoutMs);
      return records.length ? records : dohCaa(name);
    },
  };
}

export function createMemoryResolver(data: {
  txt?: Record<string, string[]>;
  mx?: Record<string, Array<{ exchange: string; priority: number }>>;
  a?: Record<string, string[]>;
  aaaa?: Record<string, string[]>;
  ns?: Record<string, string[]>;
  nonexistent?: string[];
}): DnsResolver {
  const lookup = <T>(table: Record<string, T> | undefined, name: string, fallback: T): T => {
    if (!table) return fallback;
    return table[name.toLowerCase()] ?? table[name] ?? fallback;
  };
  return {
    async resolveTxt(name) {
      return lookup(data.txt, name, []);
    },
    async resolveMx(name) {
      return lookup(data.mx, name, []);
    },
    async resolve4(name) {
      return lookup(data.a, name, []);
    },
    async resolve6(name) {
      return lookup(data.aaaa, name, []);
    },
    async resolveNs(name) {
      return lookup(data.ns, name, []);
    },
    async domainExists(name) {
      const normalized = name.toLowerCase();
      return !(data.nonexistent ?? []).some((missing) => {
        const value = missing.toLowerCase();
        return normalized === value || normalized.endsWith("." + value);
      });
    },
    async resolveCaa() {
      return [];
    },
  };
}

export async function mapPool<T, R>(items: T[], limit: number, mapper: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let index = 0;
  async function worker() {
    while (index < items.length) {
      const current = index++;
      results[current] = await mapper(items[current]);
    }
  }
  const workers = Array.from({ length: Math.min(limit, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}
