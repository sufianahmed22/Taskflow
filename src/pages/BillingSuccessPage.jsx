import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import SEO from '../components/common/SEO';
import SandboxBanner from '../components/billing/SandboxBanner';
import { invalidateBilling } from '../hooks/useBilling';
import { friendlyMessage } from '../utils/friendlyError';
import { BILLING_TEXT as T } from '../content/labels';

// Stripe sends people here after paying. This page never gives access itself: it asks the server to
// check with Stripe, and only then shows the result.
export default function BillingSuccessPage() {
  const [params] = useSearchParams();
  const sessionId = params.get('session_id');
  const [state, setState] = useState({ phase: 'checking', plan: '' });
  const [error, setError] = useState('');

  const check = useCallback(async () => {
    setState({ phase: 'checking', plan: '' }); setError('');
    try {
      const { data } = await api.post('/billing/sync', sessionId ? { sessionId } : {});
      invalidateBilling();
      setState({ phase: data.data.plan === 'free' ? 'waiting' : 'done', plan: data.data.planName });
    } catch (err) {
      setError(friendlyMessage(err, T.syncError));
      setState({ phase: 'error', plan: '' });
    }
  }, [sessionId]);

  useEffect(() => { check(); }, [check]);

  return (
    <div className="max-w-xl mx-auto p-6 space-y-4">
      <SEO title="Payment | TaskFlow" description="Checking your plan." />
      <SandboxBanner />
      <h1 className="text-xl font-black text-slate-900 dark:text-slate-100">{T.successTitle}</h1>
      <div aria-live="polite" className="text-sm text-slate-700 dark:text-slate-200">
        {state.phase === 'checking' && <p>{T.checking}</p>}
        {state.phase === 'done' && <p>{T.nowOn(state.plan)}</p>}
        {state.phase === 'waiting' && <p>{T.stillWaiting}</p>}
        {state.phase === 'error' && <p role="alert" className="font-medium text-rose-700 dark:text-rose-300">{error}</p>}
      </div>
      <div className="flex flex-wrap gap-2">
        {(state.phase === 'error' || state.phase === 'waiting') && (
          <button type="button" onClick={check} className="min-h-[44px] rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white hover:bg-indigo-700">{T.checkAgain}</button>
        )}
        <Link to="/settings" className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 px-4 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">{T.backToSettings}</Link>
      </div>
    </div>
  );
}
