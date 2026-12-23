import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { canWhiteLabel } from "@/lib/plans";
import { assertPublicHttpsUrl } from "@/lib/net-guard";

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  let alertWebhookUrl: string | null = null;
  if (body.alertWebhookUrl) {
    try {
      alertWebhookUrl = (await assertPublicHttpsUrl(String(body.alertWebhookUrl))).toString();
    } catch (error) {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : "Invalid webhook URL" },
        { status: 400 },
      );
    }
  }
  await prisma.user.update({
    where: { id: user.id },
    data: {
      alertEmail: Boolean(body.alertEmail),
      alertWebhookUrl,
      whiteLabel: canWhiteLabel(user.plan) ? Boolean(body.whiteLabel) : false,
    },
  });
  return NextResponse.json({ ok: true });
}
