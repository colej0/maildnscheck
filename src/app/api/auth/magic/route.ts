import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { authSecretConfigured, createSession, hashToken } from "@/lib/auth";
import { appUrl } from "@/lib/env";
import { boundedRateLimit, clientIp } from "@/lib/rate-limit";

export async function GET(request: Request) {
  if (!boundedRateLimit("auth-magic-verify", clientIp(request), 10, 60_000).ok) {
    return NextResponse.redirect(new URL("/login?error=magic", appUrl()));
  }
  if (!authSecretConfigured()) {
    return NextResponse.redirect(new URL("/login?error=magic", appUrl()));
  }
  const token = new URL(request.url).searchParams.get("token") || "";
  const link = await prisma.magicLink.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  });
  if (!link || link.usedAt || link.expiresAt < new Date()) {
    return NextResponse.redirect(new URL("/login?error=magic", appUrl()));
  }
  await prisma.magicLink.update({ where: { id: link.id }, data: { usedAt: new Date() } });
  await createSession(link.user);
  return NextResponse.redirect(new URL("/app", appUrl()));
}
