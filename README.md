# MailDNSCheck

Multi-domain email deliverability, DMARC, and DNS health monitor.

## What it does

- Public zero-login grader for SPF, DKIM, DMARC, MX, MTA-STS, BIMI, DNSBL, and TLS expiry
- Programmatic SEO library for setup guides, bounce-code fixes, and competitor comparisons
- Authenticated multi-domain dashboard with DNS drift alerts and shareable client reports
- DMARC RUA XML ingestion via Resend inbound webhooks
- HMAC-signed cron checks and weekly digests
- Stripe Checkout and Customer Portal, with a graceful fallback when billing keys are absent

## Local setup

```bash
cp .env.example .env
# set DATABASE_URL, AUTH_SECRET, CRON_SECRET
npm install
npx prisma db push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — local server
- `npm test` — unit tests
- `npm run build` — production build
- `npm start` — serve the production build

## Required to go live

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `AUTH_SECRET` | Session signing secret |
| `NEXT_PUBLIC_APP_URL` | Canonical public URL. Defaults to `https://maildnscheck.com` when unset |
| `CRON_SECRET` | HMAC secret for `/api/cron/*` |
| `RESEND_API_KEY` | Magic links, alerts, weekly digest, inbound fetch |
| `RESEND_WEBHOOK_SECRET` | Verify Resend `email.received` webhooks |
| `RESEND_INBOUND_DOMAIN` | Domain used in `dmarc+<token>@…` RUA addresses. Defaults to `maildnscheck.com` |
| `RESEND_FROM_EMAIL` | Verified From address. Defaults to `MailDNSCheck <support@maildnscheck.com>` |
| `STRIPE_SECRET_KEY` | Checkout and portal |
| `STRIPE_WEBHOOK_SECRET` | Subscription lifecycle |
| `STRIPE_PRICE_STARTER_MONTHLY` / `_ANNUAL` | Optional Starter price overrides. Live IDs are built in |
| `STRIPE_PRICE_AGENCY_MONTHLY` / `_ANNUAL` | Optional Agency price overrides. Live IDs are built in |
| `STRIPE_PRICE_MSP_MONTHLY` / `_ANNUAL` | Optional MSP price overrides. Live IDs are built in |

The app boots and serves public tools plus the free dashboard when Stripe and Resend are unset.

## Cron

Sign requests with:

```
x-maildnscheck-cron-timestamp: <unix ms>
x-maildnscheck-cron-signature: HMAC_SHA256(CRON_SECRET, `${timestamp}.${body}`)
```

- `POST /api/cron/check-domains`
- `POST /api/cron/weekly-digest`
