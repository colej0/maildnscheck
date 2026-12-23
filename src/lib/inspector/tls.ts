import tls from "node:tls";
import { isPrivateIp, normalizeRemoteAddress, resolvePublicAddresses } from "../net-guard";
import type { TlsResult } from "./types";

function unreachable(error: string): TlsResult {
  return {
    reachable: false,
    issuer: null,
    subject: null,
    validFrom: null,
    validTo: null,
    daysRemaining: null,
    expired: false,
    protocol: null,
    error,
  };
}

export async function inspectTls(hostname: string, timeoutMs = 3000): Promise<TlsResult> {
  let pinnedIp: string;
  try {
    const addresses = await resolvePublicAddresses(hostname);
    pinnedIp = addresses[0] ?? "";
    if (!pinnedIp || isPrivateIp(pinnedIp)) {
      return unreachable("Host resolves to a private address");
    }
  } catch (error) {
    return unreachable(error instanceof Error ? error.message : "Host is not allowed");
  }

  return new Promise((resolve) => {
    const socket = tls.connect(
      {
        host: pinnedIp,
        port: 443,
        servername: hostname,
        rejectUnauthorized: false,
        timeout: timeoutMs,
      },
      () => {
        const remote = normalizeRemoteAddress(socket.remoteAddress);
        if (!remote || isPrivateIp(remote) || remote !== normalizeRemoteAddress(pinnedIp)) {
          socket.destroy();
          resolve(unreachable("TLS peer address is not allowed"));
          return;
        }
        const cert = socket.getPeerCertificate();
        const protocol = socket.getProtocol();
        socket.end();
        if (!cert || !cert.valid_to) {
          resolve({
            reachable: true,
            issuer: null,
            subject: null,
            validFrom: null,
            validTo: null,
            daysRemaining: null,
            expired: false,
            protocol,
            error: "No certificate presented",
          });
          return;
        }
        const validTo = new Date(cert.valid_to);
        const validFrom = cert.valid_from ? new Date(cert.valid_from) : null;
        const daysRemaining = Math.floor((validTo.getTime() - Date.now()) / 86_400_000);
        const issuerOrg = Array.isArray(cert.issuer?.O) ? cert.issuer.O[0] : cert.issuer?.O;
        const issuerCn = Array.isArray(cert.issuer?.CN) ? cert.issuer.CN[0] : cert.issuer?.CN;
        const subjectCn = Array.isArray(cert.subject?.CN) ? cert.subject.CN[0] : cert.subject?.CN;
        resolve({
          reachable: true,
          issuer: [issuerOrg, issuerCn].filter(Boolean).join(" / ") || null,
          subject: subjectCn ?? hostname,
          validFrom: validFrom ? validFrom.toISOString() : null,
          validTo: validTo.toISOString(),
          daysRemaining,
          expired: daysRemaining < 0,
          protocol,
        });
      },
    );

    const fail = (error: string) => {
      socket.destroy();
      resolve(unreachable(error));
    };

    socket.on("timeout", () => fail("TLS connection timed out"));
    socket.on("error", (error) => fail(error.message));
  });
}
