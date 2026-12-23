import https from "node:https";
import { createPinnedLookup, isPrivateIp, normalizeRemoteAddress, resolvePublicAddresses } from "../net-guard";
import type { BimiResult, DnsResolver, MtaStsResult } from "./types";

const MAX_POLICY_BYTES = 64_000;

function fetchPinnedMtaStsPolicy(hostname: string, ip: string, timeoutMs: number): Promise<string | null> {
  return new Promise((resolve) => {
    const request = https.request(
      {
        hostname,
        servername: hostname,
        port: 443,
        path: "/.well-known/mta-sts.txt",
        method: "GET",
        headers: { host: hostname, accept: "text/plain" },
        lookup: createPinnedLookup(ip),
        timeout: timeoutMs,
      },
      (response) => {
        const remote = normalizeRemoteAddress(response.socket.remoteAddress);
        const status = response.statusCode ?? 0;
        if (!remote || isPrivateIp(remote) || remote !== normalizeRemoteAddress(ip) || status < 200 || status >= 300) {
          response.resume();
          resolve(null);
          return;
        }
        const chunks: Buffer[] = [];
        let size = 0;
        response.on("data", (chunk: Buffer) => {
          size += chunk.length;
          if (size > MAX_POLICY_BYTES) {
            request.destroy();
            resolve(null);
            return;
          }
          chunks.push(chunk);
        });
        response.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
      },
    );
    request.on("timeout", () => {
      request.destroy();
      resolve(null);
    });
    request.on("error", () => resolve(null));
    request.end();
  });
}

function parseTags(record: string): Record<string, string> {
  const tags: Record<string, string> = {};
  for (const part of record.split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    tags[part.slice(0, eq).trim().toLowerCase()] = part.slice(eq + 1).trim();
  }
  return tags;
}

export async function inspectMtaSts(domain: string, resolver: DnsResolver, fetchPolicy = true): Promise<MtaStsResult> {
  const txt = await resolver.resolveTxt(`_mta-sts.${domain}`);
  const record = txt.find((value) => /v=stsv1/i.test(value)) ?? null;
  if (!record) {
    return { present: false, record: null, policyId: null, policyFetched: false, mode: null };
  }
  const tags = parseTags(record);
  let policyFetched = false;
  let mode: string | null = null;
  if (fetchPolicy) {
    try {
      const policyHost = `mta-sts.${domain}`;
      const addresses = await resolvePublicAddresses(policyHost);
      const pinnedIp = addresses[0];
      if (!pinnedIp || isPrivateIp(pinnedIp)) {
        throw new Error("Host resolves to a private address");
      }
      const body = await fetchPinnedMtaStsPolicy(policyHost, pinnedIp, 2500);
      if (body) {
        policyFetched = true;
        const modeMatch = body.match(/^mode:\s*(\S+)/im);
        mode = modeMatch?.[1] ?? null;
      }
    } catch {
      policyFetched = false;
    }
  }
  return {
    present: true,
    record,
    policyId: tags.id ?? null,
    policyFetched,
    mode,
  };
}

export async function inspectBimi(domain: string, resolver: DnsResolver): Promise<BimiResult> {
  const txt = await resolver.resolveTxt(`default._bimi.${domain}`);
  const record = txt.find((value) => /v=bimi1/i.test(value)) ?? null;
  if (!record) {
    return { present: false, record: null, logoUrl: null, authorityUrl: null };
  }
  const tags = parseTags(record);
  return {
    present: true,
    record,
    logoUrl: tags.l || null,
    authorityUrl: tags.a || null,
  };
}
