import { Resend } from "resend";
import { isResendConfigured } from "./env";

export function getResend() {
  if (!isResendConfigured() || !process.env.RESEND_API_KEY) return null;
  return new Resend(process.env.RESEND_API_KEY);
}

export async function sendEmail(options: {
  to: string;
  subject: string;
  html: string;
  idempotencyKey: string;
}) {
  const resend = getResend();
  if (!resend) {
    return { skipped: true as const, reason: "RESEND_API_KEY is not configured" };
  }
  const from = process.env.RESEND_FROM_EMAIL || "MailDNSCheck <support@maildnscheck.com>";
  const { data, error } = await resend.emails.send(
    {
      from,
      to: [options.to],
      subject: options.subject,
      html: options.html,
    },
    { idempotencyKey: options.idempotencyKey },
  );
  if (error) {
    return { skipped: false as const, error: error.message };
  }
  return { skipped: false as const, id: data?.id };
}
