import type { Faq } from "@/components/seo-landing";

export const pricingFaqs: Faq[] = [
  {
    q: "Can I start for free?",
    a: "Yes. You can grade domains without an account, and a free account includes monitoring for one domain. No credit card is required for the free plan.",
  },
  {
    q: "What counts as a domain?",
    a: "Each domain you add to your dashboard counts as one monitored domain. Your plan sets how many domains you can monitor: 1 on Free, 10 on Starter, 50 on Agency, and 200 on MSP. One-off checks with the free grader do not require an account.",
  },
  {
    q: "Do subscriptions renew automatically?",
    a: "Yes. Subscriptions are billed in advance monthly or annually and renew automatically until you cancel. Cancelling stops future renewals. You can review the billing details in our Terms of Service before subscribing.",
  },
  {
    q: "Can I pay annually?",
    a: "Yes. Paid plans are available with monthly or annual billing. Annual billing saves about two months compared with paying monthly.",
  },
  {
    q: "How do I cancel or change my plan?",
    a: "Go to Dashboard, then Settings, and open the Stripe customer portal to cancel or change your plan. You can cancel anytime; paid features stay active until the end of the current billing period.",
  },
  {
    q: "Which plan includes API access?",
    a: "The MSP plan includes REST API access. You can create an API key in your dashboard settings.",
  },
  {
    q: "How are payments processed?",
    a: "Paid subscriptions are checked out through Stripe, and billing is managed in the Stripe customer portal.",
  },
];
