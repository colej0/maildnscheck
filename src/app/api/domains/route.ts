import { NextResponse } from "next/server";
import { requireUser, randomToken } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { normalizeDomain } from "@/lib/inspector";
import { PLAN_LIMITS } from "@/lib/plans";
import { checkAndStoreDomain } from "@/lib/monitor";

export async function GET() {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const domains = await prisma.domain.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ domains });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const raw: string[] = Array.isArray(body.hostnames) ? body.hostnames : [body.hostname];
  const hostnames = [...new Set(raw.map((value) => normalizeDomain(String(value || ""))).filter(Boolean))] as string[];
  if (hostnames.length === 0) return NextResponse.json({ error: "Enter at least one valid domain" }, { status: 400 });

  const existing = await prisma.domain.count({ where: { userId: user.id } });
  const limit = PLAN_LIMITS[user.plan];
  if (existing + hostnames.length > limit) {
    return NextResponse.json({ error: `Your ${user.plan} plan allows ${limit} domain${limit === 1 ? "" : "s"}.` }, { status: 403 });
  }

  const created = [];
  for (const hostname of hostnames) {
    const domain = await prisma.domain.upsert({
      where: { userId_hostname: { userId: user.id, hostname } },
      update: {},
      create: {
        userId: user.id,
        hostname,
        ruaToken: randomToken(8),
        shareToken: randomToken(12),
      },
    });
    try {
      await checkAndStoreDomain(domain.id);
    } catch {
      // Keep the domain even if the live check fails.
    }
    created.push(domain);
  }
  return NextResponse.json({ domains: created });
}
