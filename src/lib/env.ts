export const DEFAULT_APP_URL = "https://maildnscheck.com";
export const SUPPORT_EMAIL = "support@maildnscheck.com";
export const DMARC_RUA_EMAIL = "dmarc@maildnscheck.com";

export function appUrl() {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  return (configured || DEFAULT_APP_URL).replace(/\/$/, "");
}

export function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

export function isStripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function isResendConfigured() {
  return Boolean(process.env.RESEND_API_KEY);
}

export function inboundDomain() {
  return process.env.RESEND_INBOUND_DOMAIN || "maildnscheck.com";
}

export function configState() {
  return {
    database: isDatabaseConfigured(),
    stripe: isStripeConfigured(),
    stripeWebhook: Boolean(process.env.STRIPE_WEBHOOK_SECRET),
    resend: isResendConfigured(),
    resendWebhook: Boolean(process.env.RESEND_WEBHOOK_SECRET),
    cron: Boolean(process.env.CRON_SECRET),
    auth: Boolean(process.env.AUTH_SECRET),
    inboundDomain: inboundDomain(),
  };
}
