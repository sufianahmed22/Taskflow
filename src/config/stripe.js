// The browser side of Stripe. Only the PUBLISHABLE key is used here (it is meant to be public).
// It must be a TEST key (pk_test_...). The secret key lives on the server only.
import { loadStripe } from '@stripe/stripe-js';

export const publishableKey = () => String(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '').trim();
export const isTestPublishableKey = (k) => /^pk_test_[A-Za-z0-9]/.test(k || '');
export const stripeKeyProblem = () => {
  const k = publishableKey();
  if (!k) return 'missing';
  if (!isTestPublishableKey(k)) return 'not-test';
  return null;
};

let cached = null;
export const getStripePromise = () => {
  if (!cached) cached = loadStripe(publishableKey());
  return cached;
};
export const resetStripeForTests = () => { cached = null; };
