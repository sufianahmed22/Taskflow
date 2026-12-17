import React from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePlans, useMyBilling, money } from '../../hooks/useBilling';
import { BILLING_TEXT as T } from '../../content/labels';
import SandboxBanner from './SandboxBanner';

// The three plans. Prices and limits come from the server (utils/plans.js + Stripe), never from this file.
export default function PricingSection({ heading = true }) {
  const { user } = useAuth();
  const { data, isLoading, isError } = usePlans();
  const platform = Boolean(user?.isSuperAdmin || user?.isSiteOwner);
  const { data: me } = useMyBilling(user?._id, Boolean(user) && !platform);
  const canSubscribe = user?.accountType !== 'member';

  const action = (plan) => {
    if (platform) return null;
    if (!user) {
      return (
        <Link to="/register" className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white hover:bg-indigo-700">
          {plan.key === 'free' ? T.startFree : T.createToChoose}
        </Link>
      );
    }
    if (me?.plan === plan.key) {
      return <p className="min-h-[44px] flex items-center justify-center text-sm font-bold text-emerald-700 dark:text-emerald-300">{T.yourPlan}</p>;
    }
    if (plan.key === 'free') return <p className="min-h-[44px] flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">{T.freeNote}</p>;
    if (!canSubscribe) return <p className="text-xs text-slate-600 dark:text-slate-300">{T.askOwner}</p>;
    return (
      <Link to={`/billing/checkout?plan=${plan.key}`} className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white hover:bg-indigo-700">
        {T.choose(plan.name)}
      </Link>
    );
  };

  return (
    <section id="pricing" aria-labelledby="pricing-h" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      {heading && (
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 id="pricing-h" className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight dark:text-slate-100">{T.pricingTitle}</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">{T.pricingIntro}</p>
        </div>
      )}
      <SandboxBanner className="max-w-3xl mx-auto" />
      {isLoading && <p className="text-center text-sm text-slate-500 dark:text-slate-400 min-h-[560px] md:min-h-[420px]">{T.loading}</p>}
      {isError && <p role="alert" className="text-center text-sm font-medium text-rose-700 dark:text-rose-300">{T.plansError}</p>}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {(data?.plans || []).map((plan) => (
          <article key={plan.key} aria-label={`${plan.name} plan`} className={`flex flex-col rounded-3xl border bg-white p-6 shadow-2xs dark:bg-slate-900 ${plan.key === 'pro' ? 'border-indigo-400 ring-2 ring-indigo-200 dark:border-indigo-500 dark:ring-indigo-900' : 'border-slate-200/80 dark:border-slate-800'}`}>
            <h3 className="text-lg font-black text-slate-900 dark:text-slate-100">{plan.name}</h3>
            <p className="mt-2 text-3xl font-black text-slate-900 dark:text-slate-100">
              {money(plan.priceCents)}
              {plan.priceCents > 0 && <span className="text-sm font-semibold text-slate-500 dark:text-slate-400"> {T.perMonth}</span>}
            </p>
            <ul className="mt-4 flex-1 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              {[T.workspacesLimit(plan.limits.workspaces), T.projectsLimit(plan.limits.activeProjects), T.peopleLimit(plan.limits.members), T.everyFeature].map((line) => (
                <li key={line} className="flex items-start gap-2"><Check className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />{line}</li>
              ))}
            </ul>
            <div className="mt-5">{action(plan)}</div>
          </article>
        ))}
      </div>
      <p className="text-center text-xs text-slate-500 dark:text-slate-400">{T.keepData}</p>
    </section>
  );
}
