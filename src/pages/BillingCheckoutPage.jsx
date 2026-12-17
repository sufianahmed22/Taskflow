import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from '@stripe/react-stripe-js';
import api from '../api/axios';
import SEO from '../components/common/SEO';
import SandboxBanner from '../components/billing/SandboxBanner';
import TestCardsPanel from '../components/billing/TestCardsPanel';
import { useAuth } from '../context/AuthContext';
import { usePlans, money } from '../hooks/useBilling';
import { getStripePromise, stripeKeyProblem } from '../config/stripe';
import { friendlyMessage } from '../utils/friendlyError';
import { BILLING_TEXT as T } from '../content/labels';

const PAID = ['pro', 'business'];

// The Stripe card form sits inside our own page, with the example cards next to it.
export default function BillingCheckoutPage() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const plan = params.get('plan');
  const { data: plansData } = usePlans();
  const [secret, setSecret] = useState('');
  const [error, setError] = useState('');
  const [loadFailed, setLoadFailed] = useState(false);
  const [tries, setTries] = useState(0);
  const [hostedBusy, setHostedBusy] = useState(false);

  const keyProblem = stripeKeyProblem();
  const isOwner = Boolean(user) && user.accountType !== 'member' && !user.isSuperAdmin && !user.isSiteOwner;
  const planInfo = useMemo(() => plansData?.plans?.find((p) => p.key === plan), [plansData, plan]);
  const ready = PAID.includes(plan) && isOwner && !keyProblem;

  const start = useCallback(async () => {
    setError(''); setLoadFailed(false); setSecret('');
    try {
      const stripe = await getStripePromise();
      if (!stripe) throw new Error('stripe-not-loaded');
      const { data } = await api.post('/billing/checkout', { plan });
      if (data.data.mode === 'hosted') { window.location.assign(data.data.url); return; }
      setSecret(data.data.clientSecret);
    } catch (err) {
      if (err?.message === 'stripe-not-loaded' || !err?.response) setLoadFailed(true);
      else setError(friendlyMessage(err, T.checkoutError));
    }
  }, [plan]);

  useEffect(() => { if (ready) start(); }, [ready, start, tries]);

  const openHosted = async () => {
    setHostedBusy(true); setError('');
    try {
      const { data } = await api.post('/billing/checkout', { plan, ui: 'hosted' });
      window.location.assign(data.data.url);
    } catch (err) {
      setError(friendlyMessage(err, T.checkoutError));
      setHostedBusy(false);
    }
  };

  if (plan && !PAID.includes(plan)) return <Navigate to="/pricing" replace />;

  const blocker = (text) => (
    <div className="max-w-2xl mx-auto p-6 space-y-4">
      <SandboxBanner />
      <p role="alert" className="text-sm text-slate-700 dark:text-slate-200">{text}</p>
      <Link to="/settings" className="inline-flex min-h-[44px] items-center text-sm font-bold text-indigo-700 underline dark:text-indigo-300">{T.backToSettings}</Link>
    </div>
  );

  let body;
  if (!isOwner) body = blocker(T.ownerOnly);
  else if (keyProblem === 'missing') body = blocker(T.keyMissing);
  else if (keyProblem === 'not-test') body = blocker(T.keyNotTest);
  else if (!PAID.includes(plan)) body = blocker(T.pickPlan);
  else {
    body = (
      <div className="space-y-5">
        <SandboxBanner />
        <h1 className="text-xl font-black text-slate-900 dark:text-slate-100">
          {T.checkoutTitle(planInfo?.name || plan)}{planInfo ? ` · ${money(planInfo.priceCents)} ${T.perMonth}` : ''}
        </h1>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="order-2 lg:order-1 rounded-3xl border border-slate-200/80 bg-white p-3 shadow-2xs dark:border-slate-800 dark:bg-slate-900 min-h-[300px]">
            {error && (
              <div role="alert" className="p-3 text-sm font-medium text-rose-700 dark:text-rose-300">
                {error} <Link to="/settings" className="underline font-bold">{T.backToSettings}</Link>
              </div>
            )}
            {loadFailed && (
              <div role="alert" className="p-3 space-y-3 text-sm text-slate-700 dark:text-slate-200">
                <p>{T.stripeLoadFailed}</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setTries((t) => t + 1)} className="min-h-[44px] rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white hover:bg-indigo-700">{T.tryAgain}</button>
                  <button type="button" onClick={openHosted} disabled={hostedBusy} className="min-h-[44px] rounded-xl border border-slate-300 px-4 text-sm font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200">{T.useHosted}</button>
                </div>
              </div>
            )}
            {!error && !loadFailed && !secret && <p className="p-3 text-sm text-slate-500 dark:text-slate-400">{T.preparing}</p>}
            {secret && (
              <EmbeddedCheckoutProvider stripe={getStripePromise()} options={{ clientSecret: secret }}>
                <EmbeddedCheckout />
              </EmbeddedCheckoutProvider>
            )}
          </div>
          <div className="order-1 lg:order-2"><TestCardsPanel /></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6">
      <SEO title="Checkout | TaskFlow" description="Pick a plan (test mode)." />
      {body}
    </div>
  );
}
