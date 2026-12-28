import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  MAX_ACTIVE_API_KEYS,
  MSP_REQUIRED_MESSAGE,
  canUseApi,
  cleanKeyName,
  generateApiKey,
  publicApiKey,
} from "@/lib/api-keys";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const keys = await prisma.apiKey.findMany({
    where: { userId: user.id, revokedAt: null },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, keyPrefix: true, lastUsedAt: true, createdAt: true },
  });
  return NextResponse.json({ keys: keys.map(publicApiKey), plan: user.plan, apiAccess: canUseApi(user.plan) });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canUseApi(user.plan)) {
    return NextResponse.json({ error: MSP_REQUIRED_MESSAGE, code: "msp_required" }, { status: 403 });
  }
  const body = await request.json().catch(() => ({}));
  const name = cleanKeyName(body?.name);
  const active = await prisma.apiKey.count({ where: { userId: user.id, revokedAt: null } });
  if (active >= MAX_ACTIVE_API_KEYS) {
    return NextResponse.json(
      { error: `You already have ${MAX_ACTIVE_API_KEYS} active API keys. Revoke one before creating another.` },
      { status: 400 },
    );
  }
  const generated = generateApiKey();
  const created = await prisma.apiKey.create({
    data: { userId: user.id, name, keyPrefix: generated.keyPrefix, keyHash: generated.keyHash },
    select: { id: true, name: true, keyPrefix: true, lastUsedAt: true, createdAt: true },
  });
  return NextResponse.json(
    {
      key: generated.raw,
      apiKey: publicApiKey(created),
      warning: "Copy this key now. It is shown only once and cannot be recovered.",
    },
    { status: 201 },
  );
}
