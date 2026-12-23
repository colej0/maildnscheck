import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authSecretConfigured, createSession, hashPassword, randomToken } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/env";
import { normalizeDomain } from "@/lib/inspector";
import { checkAndStoreDomain } from "@/lib/monitor";
import { boundedRateLimit, clientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!boundedRateLimit("auth-signup", clientIp(request), 8, 60_000).ok) {
    return NextResponse.json({ error: "Too many signup attempts. Try again in a minute." }, { status: 429 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "DATABASE_URL is not configured" }, { status: 503 });
  }
  if (!authSecretConfigured()) {
    return NextResponse.json({ error: "AUTH_SECRET is not configured" }, { status: 503 });
  }
  const body = await request.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!email || password.length < 8) {
    return NextResponse.json({ error: "Email and a password of at least 8 characters are required" }, { status: 400 });
  }
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return NextResponse.json({ error: "An account with that email already exists" }, { status: 409 });

  const user = await prisma.user.create({
    data: { email, passwordHash: await hashPassword(password) },
  });

  const hostname = body.domain ? normalizeDomain(String(body.domain)) : null;
  if (hostname) {
    const domain = await prisma.domain.create({
      data: {
        userId: user.id,
        hostname,
        ruaToken: randomToken(8),
        shareToken: randomToken(12),
      },
    });
    try {
      await checkAndStoreDomain(domain.id);
    } catch {
      // Domain is saved even if the first live check fails.
    }
  }

  await createSession(user);
  return NextResponse.json({ ok: true });
}
