import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authSecretConfigured, createSession, verifyPassword } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/env";
import { boundedRateLimit, clientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!boundedRateLimit("auth-login", clientIp(request), 10, 60_000).ok) {
    return NextResponse.json({ error: "Too many login attempts. Try again in a minute." }, { status: 429 });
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
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user?.passwordHash || !(await verifyPassword(password, user.passwordHash))) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }
  await createSession(user);
  return NextResponse.json({ ok: true });
}
