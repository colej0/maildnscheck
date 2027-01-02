import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { buildCsp } from "@/lib/csp";
import { isDynamicRoute } from "@/lib/dynamic-routes";

type ReqResponse = http.ServerResponse & { req?: http.IncomingMessage };

const marker = Symbol.for("maildnscheck.staticCspInstalled");
const globalState = globalThis as typeof globalThis & { [marker]?: boolean };

function hashes(html: string, tag: "script" | "style"): string[] {
  const result = new Set<string>();
  const expression = tag === "script"
    ? /<script\b([^>]*)>([\s\S]*?)<\/script>/gi
    : /<style\b([^>]*)>([\s\S]*?)<\/style>/gi;
  for (const match of html.matchAll(expression)) {
    const attrs = match[1];
    const content = match[2];
    if (!content) continue;
    if (tag === "script") {
      if (/\bsrc\s*=/i.test(attrs)) continue;
      if (/\btype\s*=\s*["']application\/ld\+json["']/i.test(attrs)) continue;
    }
    result.add("'sha256-" + createHash("sha256").update(content, "utf8").digest("base64") + "'");
  }
  return [...result];
}

export function policyForHtml(html: string): string {
  const scriptHashes = hashes(html, "script");
  const styleHashes = hashes(html, "style");
  let policy = buildCsp(scriptHashes.join(" "));
  if (styleHashes.length) {
    policy = policy.replace("style-src 'self'", "style-src 'self' " + styleHashes.join(" "));
  }
  return policy;
}

const policyCache = new Map<string, string>();

function cachedPolicy(pathname: string, status: number, etag: string): string | null {
  const known = policyCache.get(etag);
  if (known) return known;
  try {
    const decoded = decodeURIComponent(pathname);
    const relative = status === 404 ? "_not-found" : decoded === "/" ? "index" : decoded.replace(/^\/+/, "");
    const root = path.join(process.cwd(), ".next", "server", "app");
    const filename = path.resolve(root, relative + ".html");
    if (!filename.startsWith(root + path.sep)) return null;
    const html = fs.readFileSync(filename, "utf8");
    return policyForHtml(html);
  } catch {
    return null;
  }
}

if (!globalState[marker]) {
  globalState[marker] = true;

  // Dynamic pages use nonces for scripts, but Next.js does not add nonces to
  // its experimental inline stylesheet. Allow only the stylesheets built here.
  let cssHashes: string | undefined;
  const originalWriteHead = http.ServerResponse.prototype.writeHead;
  http.ServerResponse.prototype.writeHead = function (
    this: http.ServerResponse,
    ...args: Parameters<http.ServerResponse["writeHead"]>
  ) {
    try {
      const pathname = ((this as ReqResponse).req?.url ?? "").split("?")[0];
      const policy = String(this.getHeader("Content-Security-Policy") ?? "");
      if (
        !this.headersSent &&
        isDynamicRoute(pathname) &&
        policy.includes("style-src 'self';")
      ) {
        if (cssHashes === undefined) {
          const dir = path.join(process.cwd(), ".next", "static", "css");
          const found = new Set<string>();
          for (const name of fs.readdirSync(dir)) {
            if (!name.endsWith(".css")) continue;
            const css = fs.readFileSync(path.join(dir, name));
            found.add("'sha256-" + createHash("sha256").update(css).digest("base64") + "'");
          }
          cssHashes = [...found].join(" ");
        }
        if (cssHashes) {
          this.setHeader(
            "Content-Security-Policy",
            policy.replace("style-src 'self';", "style-src 'self' " + cssHashes + ";"),
          );
        }
      }
    } catch (error) {
      console.error("Unable to add dynamic page stylesheet policy", error);
    }
    return originalWriteHead.apply(this, args);
  } as typeof originalWriteHead;

  const originalEmit = http.Server.prototype.emit;
  http.Server.prototype.emit = function (
    this: http.Server,
    event: string | symbol,
    ...args: unknown[]
  ) {
    if (event === "request") {
      const req = args[0] as http.IncomingMessage;
      const res = args[1] as ReqResponse;
      const pathname = (req?.url ?? "").split("?")[0];
      if (req && res && !isDynamicRoute(pathname) && !pathname.startsWith("/api/") && !pathname.startsWith("/_next/")) {
        const apply = (target: ReqResponse, chunk: unknown) => {
          try {
            if (target.headersSent) return;
            const type = String(target.getHeader("Content-Type") ?? "");
            const cache = String(target.getHeader("Cache-Control") ?? "");
            const etag = String(target.getHeader("ETag") ?? "");
            let policy: string | null = null;

            if (type.includes("text/html") && (typeof chunk === "string" || Buffer.isBuffer(chunk))) {
              const html = typeof chunk === "string" ? chunk : chunk.toString("utf8");
              if (
                html.startsWith("<!DOCTYPE html>") ||
                html.startsWith("<!doctype html>") ||
                html.startsWith("<html")
              ) {
                policy = (etag && policyCache.get(etag)) || policyForHtml(html);
                if (etag) {
                  if (policyCache.size >= 300) {
                    const first = policyCache.keys().next().value;
                    if (first !== undefined) policyCache.delete(first);
                  }
                  policyCache.set(etag, policy);
                }
              }
            } else if (
              etag &&
              !chunk &&
              (type.includes("text/html") || (target.statusCode === 304 && target.getHeader("x-nextjs-prerender")))
            ) {
              // HEAD and conditional requests do not send a body.
              if (req.method === "HEAD" || target.statusCode === 304) {
                policy = cachedPolicy(pathname, target.statusCode, etag);
              }
            }

            if (policy) {
              target.setHeader("Content-Security-Policy", policy);
              if (
                (target.statusCode === 200 || target.statusCode === 304) &&
                cache.includes("s-maxage") &&
                !cache.includes("no-store")
              ) {
                target.setHeader("Cache-Control", "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400");
              }
            }
          } catch (error) {
            console.error("Unable to add static page security headers", error);
          }
        };

        // Next compression replaces res.end and sends headers before calling the
        // previous method. Keep this hook outermost whenever another wrapper is installed.
        const wrap = (next: http.ServerResponse["end"]) =>
          function (this: ReqResponse, ...endArgs: Parameters<http.ServerResponse["end"]>) {
            apply(this, endArgs[0]);
            return next.apply(this, endArgs);
          } as http.ServerResponse["end"];

        let current = wrap(res.end);
        Object.defineProperty(res, "end", {
          configurable: true,
          enumerable: true,
          get: () => current,
          set: (next: http.ServerResponse["end"]) => {
            current = wrap(next);
          },
        });
      }
    }
    return (originalEmit as (...values: unknown[]) => boolean).call(this, event, ...args);
  } as typeof originalEmit;
}
