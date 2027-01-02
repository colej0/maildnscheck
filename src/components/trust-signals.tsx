import Link from "next/link";

const link = "underline underline-offset-4";

export function TrustSignals() {
  return (
    <section className="mt-16" aria-labelledby="trust-heading">
      <h2 id="trust-heading" className="text-2xl font-semibold">What to expect from MailDNSCheck</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3 text-sm">
        <div className="card p-5">
          <h3 className="text-base font-semibold">Free, no signup for one-off checks</h3>
          <p className="muted mt-2">Enter a domain to run a one-off check without creating an account or entering a card. Monitoring one domain is free with an account.</p>
        </div>
        <div className="card p-5">
          <h3 className="text-base font-semibold">Live checks against public DNS</h3>
          <p className="muted mt-2">Checks read public DNS records and connect to public mail servers. You do not give us access to your DNS provider or your email account.</p>
        </div>
        <div className="card p-5">
          <h3 className="text-base font-semibold">Built on open standards</h3>
          <p className="muted mt-2">
            Email authentication checks follow the published standards:{" "}
            <a className={link} href="https://www.rfc-editor.org/rfc/rfc7208">SPF (RFC 7208)</a>,{" "}
            <a className={link} href="https://www.rfc-editor.org/rfc/rfc6376">DKIM (RFC 6376)</a>, and{" "}
            <a className={link} href="https://www.rfc-editor.org/rfc/rfc9989">DMARC (RFC 9989)</a>. DMARC reporting is defined in{" "}
            <a className={link} href="https://www.rfc-editor.org/rfc/rfc9990">RFC 9990</a> and{" "}
            <a className={link} href="https://www.rfc-editor.org/rfc/rfc9991">RFC 9991</a>.
          </p>
        </div>
        <div className="card p-5">
          <h3 className="text-base font-semibold">Security and data</h3>
          <p className="muted mt-2">
            We use HTTPS and store hashed passwords. Stripe processes payments; we never receive or store full card numbers. We do not sell user data.
            Read the <Link prefetch={false} className={link} href="/privacy">Privacy Policy</Link>.
          </p>
        </div>
        <div className="card p-5">
          <h3 className="text-base font-semibold">Built by an independent developer</h3>
          <p className="muted mt-2">
            MailDNSCheck is independently built and run. <Link prefetch={false} className={link} href="/about">Learn about MailDNSCheck</Link>{" "}
            or <Link prefetch={false} className={link} href="/contact">contact us</Link>.
          </p>
        </div>
        <div className="card p-5">
          <h3 className="text-base font-semibold">Cancel paid plans anytime</h3>
          <p className="muted mt-2">
            Cancel from the Stripe customer portal in your dashboard settings. Paid features remain available until the end of the current billing period.
            Read the <Link prefetch={false} className={link} href="/terms">billing terms</Link>.
          </p>
        </div>
      </div>
    </section>
  );
}
