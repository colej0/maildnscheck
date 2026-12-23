import { NextResponse } from "next/server";
import { verifyCronRequest } from "@/lib/cron-auth";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { isDatabaseConfigured } from "@/lib/env";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.text();
  const auth = verifyCronRequest(request, body);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });
  if (!isDatabaseConfigured()) return NextResponse.json({ error: "DATABASE_URL is not configured" }, { status: 503 });

  const users = await prisma.user.findMany({
    where: { alertEmail: true, domains: { some: {} } },
    include: { domains: true },
  });

  const sent = [];
  for (const user of users) {
    const rows = user.domains
      .map((domain) => `<li><strong>${domain.hostname}</strong> · score ${domain.score ?? "n/a"} · DMARC ${domain.dmarcPolicy ?? "missing"} · SPF ${domain.spfLookups ?? "?"}/10 · ${domain.blacklisted ? "BLACKLISTED" : "clear"}</li>`)
      .join("");
    const result = await sendEmail({
      to: user.email,
      subject: "MailDNSCheck weekly digest",
      html: `<p>Your monitored domains this week:</p><ul>${rows}</ul><p>MailDNSCheck · support@maildnscheck.com</p>`,
      idempotencyKey: `digest/${user.id}/${new Date().toISOString().slice(0, 10)}`,
    });
    sent.push({ email: user.email, result });
  }

  return NextResponse.json({ ok: true, users: users.length, sent });
}
