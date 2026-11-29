import 'server-only';
import Stripe from 'stripe';

let stripe: Stripe | undefined;

// Created on first use so builds don't need STRIPE_SECRET_KEY.
export function getStripe() {
  if (!stripe) {
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);
  }
  return stripe;
}
