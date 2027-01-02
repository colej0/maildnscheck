import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { buildCsp } from "@/lib/csp";
import { isDynamicRoute } from "@/lib/dynamic-routes";
import { legacyRedirect } from "@/lib/legacy-redirects";

async function sessionIsValid(token: string | undefined) {
  const secret = process.env.AUTH_SECRET;
  if (!token || !secret || secret.length < 32) return false;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret));
    return Boolean(payload.sub);
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  const legacy = legacyRedirect(pathname);
  if (legacy) {
    const target = new URL(request.url);
    target.pathname = legacy;
    return NextResponse.redirect(target, 301);
  }

  if (pathname === "/_session-status") {
    // Read-only display state for cached public pages. No user data is returned.
    const token = request.cookies.get("dg_session")?.value;
    let loggedIn = false;
    const secret = process.env.AUTH_SECRET;
    if (token && secret && secret.length >= 32) {
      try {
        const { payload } = await jwtVerify(token, new TextEncoder().encode(secret));
        loggedIn = Boolean(payload.sub) && typeof payload.email === "string";
      } catch {
        loggedIn = false;
      }
    }
    return NextResponse.json(
      { loggedIn },
      { headers: { // Only returns whether this browser is logged in. private/no-cache avoids
      // shared caching while still allowing the public page into bfcache.
      "Cache-Control": "private, no-cache, must-revalidate", "Vary": "Cookie" } },
    );
  }

  if (request.nextUrl.pathname.startsWith("/app")) {
    const session = request.cookies.get("dg_session")?.value;
    if (!(await sessionIsValid(session))) {
      const login = new URL("/login", request.url);
      login.searchParams.set("next", request.nextUrl.pathname);
      return NextResponse.redirect(login);
    }
  }
  // Expose the request path to the root layout so it can emit page-specific
  // JSON-LD inside <head>. Always overwrite any client-supplied value.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-mdc-pathname", request.nextUrl.pathname);
  requestHeaders.delete("x-nonce");

  let csp: string;
  if (isDynamicRoute(pathname) && process.env.NODE_ENV !== "development") {
    const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
    csp = buildCsp("'nonce-" + nonce + "' 'strict-dynamic'");
    requestHeaders.set("x-nonce", nonce);
    requestHeaders.set("Content-Security-Policy", csp);
  } else if (process.env.NODE_ENV === "development") {
    csp = buildCsp("'unsafe-inline'");
  } else {
    // The Node instrumentation hook replaces this with hashes of the cached HTML.
    csp = buildCsp("");
    requestHeaders.delete("Content-Security-Policy");
  }

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  if (isDynamicRoute(pathname)) {
    response.headers.set("Cache-Control", "private, no-cache, no-store, max-age=0, must-revalidate");
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/).*)"],
};
