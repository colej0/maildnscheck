import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { checkAndStoreDomain } from "@/lib/monitor";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const domain = await prisma.domain.findFirst({ where: { id, userId: user.id } });
  if (!domain) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const result = await checkAndStoreDomain(domain.id);
  return NextResponse.json(result);
}
