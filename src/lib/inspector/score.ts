import type { InspectionResult, Issue, Severity } from "./types";

const SEVERITY_WEIGHT: Record<Severity, number> = {
  critical: 25,
  high: 15,
  medium: 8,
  low: 3,
  info: 0,
};

export function gradeForScore(score: number): InspectionResult["grade"] {
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 55) return "D";
  return "F";
}

export function collectIssues(result: Omit<InspectionResult, "score" | "grade" | "issues" | "fixes" | "durationMs" | "checkedAt">): Issue[] {
  const issues: Issue[] = [];
  const { domain, spf, dmarc, dkim, mx, mtaSts, bimi, dnsbl, tls } = result;

  if (!mx.present) {
    issues.push({
      id: "mx-missing",
      severity: "critical",
      title: "No MX records found",
      detail: `${domain} has no MX records, so receiving mail servers cannot deliver inbound mail.`,
      fix: "Publish MX records that point at your mailbox provider.",
    });
  }

  if (!spf.present) {
    issues.push({
      id: "spf-missing",
      severity: "critical",
      title: "SPF record is missing",
      detail: "Without SPF, Gmail, Yahoo, and Outlook cannot verify which servers may send mail for this domain.",
      fix: "Publish a single TXT record starting with v=spf1 that lists every sending service.",
    });
  } else {
    if (spf.multipleRecords) {
      issues.push({
        id: "spf-multiple",
        severity: "critical",
        title: "Multiple SPF records published",
        detail: "RFC 7208 requires exactly one SPF record. Multiple records cause a permerror and mail may be rejected.",
        fix: "Merge every include into one v=spf1 TXT record and delete the extras.",
      });
    }
    if (spf.lookupCount > 10) {
      issues.push({
        id: "spf-lookups",
        severity: "critical",
        title: `SPF uses ${spf.lookupCount}/10 DNS lookups`,
        detail: "Gmail and Outlook treat SPF permerror as authentication failure. Flatten includes or remove unused senders.",
        fix: "Remove unused include: mechanisms until the recursive lookup count is 10 or fewer.",
      });
    } else if (spf.lookupCount >= 8) {
      issues.push({
        id: "spf-lookups-warn",
        severity: "medium",
        title: `SPF is close to the lookup limit (${spf.lookupCount}/10)`,
        detail: "Adding another ESP will likely push this domain over the RFC 7208 10-lookup limit.",
      });
    }
    if (spf.permerror && spf.lookupCount <= 10 && !spf.multipleRecords) {
      issues.push({
        id: "spf-permerror",
        severity: "high",
        title: "SPF evaluation returns permerror",
        detail: spf.permerrorReasons.join(" "),
      });
    }
    if (spf.allQualifier === "+") {
      issues.push({
        id: "spf-plus-all",
        severity: "critical",
        title: "SPF ends with +all",
        detail: "+all authorizes every server on the internet to send as this domain.",
        fix: "Replace +all with ~all or -all after listing legitimate senders.",
      });
    } else if (spf.allQualifier === "?") {
      issues.push({
        id: "spf-neutral-all",
        severity: "high",
        title: "SPF ends with ?all",
        detail: "?all is a neutral result and does not protect the domain from spoofing.",
        fix: "Use ~all while you monitor, then move to -all once every sender is listed.",
      });
    } else if (!spf.allQualifier && !spf.redirect) {
      issues.push({
        id: "spf-missing-all",
        severity: "medium",
        title: "SPF record has no all mechanism",
        detail: "Receivers cannot tell what to do with mail from unlisted servers.",
      });
    }
  }

  if (!dmarc.present) {
    issues.push({
      id: "dmarc-missing",
      severity: "critical",
      title: "DMARC record is missing",
      detail: [...(dmarc.discovery?.warnings ?? []), "Google, Yahoo, and Microsoft require a DMARC policy for bulk senders. Without it, spoofed mail is easier and inbox placement suffers."].join(" "),
      fix: `Publish _dmarc.${dmarc.checkedDomain ?? domain} with at least p=none and a rua reporting address, then move to quarantine or reject.`,
    });
  } else {

    if (dmarc.inherited && dmarc.inheritance) {
      issues.push({
        id: "dmarc-inherited",
        severity: "info",
        title: dmarc.inheritance.description,
        detail: (dmarc.checkedDomain ?? domain) + " has no DMARC record of its own. " + (dmarc.effectivePolicy
          ? "The applicable policy is " + (dmarc.effectivePolicyTag ?? "p") + "=" + dmarc.effectivePolicy + (dmarc.processing === "fallback" ? " (fallback)." : ".")
          : "Receivers apply no DMARC processing."),
      });
    }
    for (const [index, warning] of (dmarc.discovery?.warnings ?? []).entries()) {
      issues.push({
        id: "dmarc-discovery-" + index,
        severity: warning.startsWith("Multiple ") || warning.startsWith("Ignored ") ? "medium" : "low",
        title: "DMARC discovery warning",
        detail: warning,
      });
    }
    if (dmarc.processing === "none") {
      issues.push({
        id: "dmarc-no-processing",
        severity: "critical",
        title: "No DMARC processing is applied",
        detail: [...dmarc.errors, dmarc.processingDetail ?? ""].filter(Boolean).join(" "),
        fix: "Publish a single DMARC record with a valid p= policy and correct or remove any invalid sp= or np= tags.",
      });
    } else {
      if (!dmarc.valid) {
        issues.push({
          id: "dmarc-invalid",
          severity: "high",
          title: "DMARC record is invalid",
          detail: dmarc.errors.join(" "),
        });
      }
      if (dmarc.processing === "fallback") {
        issues.push({
          id: "dmarc-policy-fallback",
          severity: "info",
          title: "DMARC falls back to p=none",
          detail: dmarc.processingDetail ?? "",
        });
      }
    }
    const appliedPolicy = dmarc.effectivePolicy !== undefined ? dmarc.effectivePolicy : dmarc.policy;
    if (appliedPolicy === "none") {
      const appliedTag = dmarc.effectivePolicyTag ?? "p";
      issues.push({
        id: "dmarc-none",
        severity: "high",
        title: "DMARC policy is " + appliedTag + "=none",
        detail: "This policy only monitors. Attackers can still spoof this domain into inboxes.",
        fix: "After reviewing aggregate reports, move to quarantine and then, if appropriate, reject.",
      });
    }
    const deprecated = ["pct", "rf", "ri"].filter((tag) => dmarc.tags?.[tag] !== undefined);
    if (deprecated.includes("pct") || (dmarc.pct !== null && dmarc.pct < 100)) {
      const value = dmarc.tags?.pct ?? String(dmarc.pct);
      issues.push({
        id: "dmarc-pct",
        severity: "info",
        title: `DMARC pct=${value} is deprecated`,
        detail: "RFC 9989 removed the pct tag. This record is still accepted and this notice does not reduce your score. You can remove pct when you next update the record; use t=y to test a policy.",
      });
    }
    for (const tag of deprecated.filter((tag) => tag !== "pct")) {
      issues.push({
        id: `dmarc-${tag}`,
        severity: "info",
        title: `DMARC ${tag} is deprecated`,
        detail: `RFC 9989 removed the ${tag} tag. This record is still accepted.`,
      });
    }
    if (dmarc.testMode === "y" || (dmarc.testMode === undefined && dmarc.tags?.t?.toLowerCase() === "y")) {
      if ([dmarc.policy, dmarc.subdomainPolicy, dmarc.nonExistentSubdomainPolicy].some((policy) => policy === "quarantine" || policy === "reject")) {
        issues.push({
          id: "dmarc-test-mode",
          severity: "info",
          title: "DMARC policy is in test mode (t=y)",
          detail: "Under RFC 9989, t=y asks receivers to apply one level less than the stated enforcement policy. Remove t=y or set t=n when you are ready to enforce the full policy.",
        });
      }
    }
    if (dmarc.rua.length === 0) {
      issues.push({
        id: "dmarc-rua-missing",
        severity: "medium",
        title: "DMARC has no rua reporting address",
        detail: "Without rua, you cannot see who is sending as your domain or whether alignment is failing.",
        fix: "Add rua=mailto:dmarc@your-domain (or dmarc@maildnscheck.com).",
      });
    }
  }

  if (!dkim.found) {
    issues.push({
      id: "dkim-missing",
      severity: "high",
      title: "No DKIM public key found on common selectors",
      detail: "MailDNSCheck probed common selectors and did not find a published DKIM key. Mail may fail alignment even if SPF passes.",
      fix: "Enable DKIM in your mailbox or ESP console and publish the selector._domainkey TXT record. Re-check with a custom selector if you use a nonstandard name.",
    });
  } else if (dkim.selectors.some((selector) => selector.revoked)) {
    issues.push({
      id: "dkim-revoked",
      severity: "medium",
      title: "A DKIM selector is published with an empty public key",
      detail: "An empty p= tag revokes that selector. Confirm production selectors still have live keys.",
    });
  }

  if (dnsbl.listed) {
    const listed = dnsbl.hits.filter((hit) => hit.listed);
    issues.push({
      id: "dnsbl-listed",
      severity: "critical",
      title: "Sending IP is listed on a DNS blacklist",
      detail: listed.map((hit) => `${hit.ip} on ${hit.list}`).join("; "),
      fix: "Stop the abusive traffic, then request delisting from the affected blacklist operators.",
    });
  }

  if (tls.reachable && tls.expired) {
    issues.push({
      id: "tls-expired",
      severity: "high",
      title: "TLS certificate is expired",
      detail: `The certificate for ${domain} expired on ${tls.validTo}.`,
    });
  } else if (tls.reachable && tls.daysRemaining !== null && tls.daysRemaining < 14) {
    issues.push({
      id: "tls-expiring",
      severity: "medium",
      title: `TLS certificate expires in ${tls.daysRemaining} days`,
      detail: "Renew the certificate before browsers and API clients start failing HTTPS checks.",
    });
  } else if (!tls.reachable) {
    issues.push({
      id: "tls-unreachable",
      severity: "low",
      title: "HTTPS certificate could not be inspected",
      detail: tls.error ?? "Port 443 did not complete a TLS handshake.",
    });
  }

  if (!mtaSts.present) {
    issues.push({
      id: "mta-sts-missing",
      severity: "low",
      title: "MTA-STS is not published",
      detail: "MTA-STS tells other mail servers to require TLS when delivering to this domain.",
    });
  }

  if (!bimi.present) {
    issues.push({
      id: "bimi-missing",
      severity: "info",
      title: "BIMI is not published",
      detail: "BIMI can display a verified brand logo in supporting inboxes after DMARC is enforced.",
    });
  }

  if (issues.length === 0) {
    issues.push({
      id: "healthy",
      severity: "info",
      title: "No blocking authentication issues found",
      detail: "SPF, DKIM, and DMARC look healthy. Keep monitoring for DNS drift and blacklist changes.",
    });
  }

  const order: Severity[] = ["critical", "high", "medium", "low", "info"];
  return issues.sort((a, b) => order.indexOf(a.severity) - order.indexOf(b.severity));
}

export function scoreFromIssues(issues: Issue[]): number {
  const deduction = issues.reduce((sum, issue) => sum + SEVERITY_WEIGHT[issue.severity], 0);
  return Math.max(0, Math.min(100, 100 - deduction));
}
