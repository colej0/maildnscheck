import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const domain = await prisma.domain.findFirst({
    where: { id, userId: user.id },
    include: { snapshots: { orderBy: { checkedAt: "desc" }, take: 20 }, alerts: { orderBy: { createdAt: "desc" }, take: 20 } },
  });
  if (!domain) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ domain });
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  await prisma.domain.deleteMany({ where: { id, userId: user.id } });
  return NextResponse.json({ ok: true });
}
