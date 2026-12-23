import Stripe from "stripe";
import { isStripeConfigured } from "./env";

let client: Stripe | null = null;

export function getStripe(): Stripe | null {
  if (!isStripeConfigured() || !process.env.STRIPE_SECRET_KEY) return null;
  if (!client) {
    client = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
  return client;
}
