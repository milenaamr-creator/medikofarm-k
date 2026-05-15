import Stripe from "stripe";

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;

  if (!key) {
    throw new Error("STRIPE_SECRET_KEY is not configured.");
  }

  return new Stripe(key, {
    apiVersion: "2026-04-22.dahlia",
  });
}

export function assertLiveStripeMode() {
  if (process.env.NODE_ENV === "production" && process.env.STRIPE_SECRET_KEY?.startsWith("sk_test_")) {
    throw new Error("Production cannot use Stripe test mode keys.");
  }
}
