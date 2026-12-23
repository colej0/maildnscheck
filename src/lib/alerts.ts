import { prisma } from "./db";
import { sendEmail } from "./email";
import { assertPublicHttpsUrl } from "./net-guard";
import type { Domain, User } from "@prisma/client";

export async function deliverAlert(options: {
  user: User;
  domain: Domain;
  alertId: string;
  severity: string;
  type: string;
  message: string;
}) {
  const { user, domain, alertId, severity, type, message } = options;
  const webhook = domain.alertWebhookUrl || user.alertWebhookUrl;
  const emailTo = domain.alertEmail || (user.alertEmail ? user.email : null);

  if (emailTo) {
    await sendEmail({
      to: emailTo,
      subject: `[MailDNSCheck] ${severity.toUpperCase()} · ${domain.hostname} · ${type}`,
      html: `<p><strong>${domain.hostname}</strong></p><p>${message}</p><p>Severity: ${severity}</p><p>MailDNSCheck · support@maildnscheck.com</p>`,
      idempotencyKey: `alert/${alertId}`,
    });
  }

  if (webhook) {
    try {
      const url = await assertPublicHttpsUrl(webhook);
      const isDiscord = url.hostname === "discord.com" || url.hostname.endsWith(".discord.com");
      const body = isDiscord
        ? { content: `**${domain.hostname}** · ${severity}\n${message}` }
        : { text: `[MailDNSCheck] ${domain.hostname} · ${severity}: ${message}`, domain: domain.hostname, severity, type, message };
      await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
        redirect: "manual",
      });
    } catch {
      // Keep monitoring even if a customer webhook is down or blocked.
    }
  }

  await prisma.alertEvent.update({
    where: { id: alertId },
    data: { deliveredAt: new Date() },
  });
}
