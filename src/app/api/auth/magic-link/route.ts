import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashToken, randomToken } from "@/lib/auth";
import { sendEmail } from "@/lib/email";
import { appUrl, isDatabaseConfigured, isResendConfigured } from "@/lib/env";
import { boundedRateLimit, clientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!boundedRateLimit("auth-magic", clientIp(request), 5, 60_000).ok) {
    return NextResponse.json({ error: "Too many magic-link requests. Try again in a minute." }, { status: 429 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "DATABASE_URL is not configured" }, { status: 503 });
  }
  const body = await request.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  if (!email) return NextResponse.json({ error: "Email is required" }, { status: 400 });

  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email },
  });
  const token = randomToken(24);
  await prisma.magicLink.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
    },
  });
  const url = `${appUrl()}/api/auth/magic?token=${token}`;

  if (!isResendConfigured()) {
    return NextResponse.json({
      message: "Resend is not configured, so the magic link was not emailed. Use email/password, or set RESEND_API_KEY.",
      devLink: process.env.NODE_ENV !== "production" ? url : undefined,
    });
  }

  const sent = await sendEmail({
    to: email,
    subject: "Your MailDNSCheck magic link",
    html: `<p>Sign in to MailDNSCheck:</p><p><a href="${url}">${url}</a></p><p>This link expires in 30 minutes.</p><p>Questions? Contact support@maildnscheck.com.</p>`,
    idempotencyKey: `magic/${user.id}/${token.slice(0, 8)}`,
  });
  if ("error" in sent && sent.error) {
    return NextResponse.json({ error: sent.error }, { status: 502 });
  }
  return NextResponse.json({ message: "Check your email for a sign-in link." });
}
