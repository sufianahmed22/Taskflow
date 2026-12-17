import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useDemo } from '../../context/DemoContext';
import { useMyBilling, useBillingStatus } from '../../hooks/useBilling';
import { friendlyMessage } from '../../utils/friendlyError';
import { BILLING_TEXT as T } from '../../content/labels';
import SandboxBanner from '../billing/SandboxBanner';

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) : '');

const Meter = ({ label, used, max }) => {
  const pct = Math.min(100, Math.round((used / Math.max(1, max)) * 100));
  return (
    <div>
      <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-200"><span>{label}</span><span>{used} / {max}</span></div>
      <div className="mt-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800" role="progressbar" aria-label={label} aria-valuenow={used} aria-valuemin={0} aria-valuemax={max}>
        <div className={`h-2 rounded-full ${pct >= 100 ? 'bg-rose-500' : 'bg-indigo-600'}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

// Settings card. The plan belongs to the PERSON who owns the workspace and covers all their workspaces.
// Only that person can change it; everybody else can read it.
export default function BillingCard() {
  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const { active: demo } = useDemo();
  const platform = Boolean(user?.isSuperAdmin || user?.isSiteOwner);
  const live = !demo && !platform;
  const status = useBillingStatus(currentWorkspace?._id, live);
  const s = status.data;
  const isOwner = Boolean(s?.isOwner);
  const mine = useMyBilling(user?._id, live && isOwner);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (platform) return null;

  const openPortal = async () => {
    setBusy(true); setError('');
    try {
      const { data } = await api.post('/billing/portal', {});
      window.location.assign(data.data.url);
    } catch (err) {
      setError(friendlyMessage(err, T.portalError));
      setBusy(false);
    }
  };

  const shell = (children) => (
    <section aria-labelledby="billing-h" className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-2xs space-y-3">
      <div className="flex items-start gap-3">
        <CreditCard className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5 dark:text-indigo-400" aria-hidden="true" />
        <div className="flex-1 min-w-0 space-y-3">
          <div>
            <h2 id="billing-h" className="text-sm font-black text-slate-900 dark:text-slate-100">{T.cardTitle}</h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{T.cardIntro}</p>
          </div>
          <SandboxBanner />
          {children}
        </div>
      </div>
    </section>
  );

  if (demo) return shell(<p className="text-sm text-slate-700 dark:text-slate-200">{T.demoNote}</p>);
  if (status.isLoading) return shell(<p className="text-xs text-slate-500 dark:text-slate-400">{T.loading}</p>);
  if (status.isError || !s) {
    return shell(
      <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300">
        {T.statusError} <button type="button" onClick={() => status.refetch()} className="underline font-bold min-h-[44px]">{T.tryAgain}</button>
      </p>
    );
  }

  const paid = s.plan !== 'free';
  const me = mine.data;
  return shell(
    <>
      <p className="text-sm text-slate-700 dark:text-slate-200">
        {isOwner ? T.onPlan : T.ownersPlan} <span className="font-black text-slate-900 dark:text-slate-100">{s.planName}</span>
        {s.status === 'trialing' && ` (${T.trial}${s.trialEnd ? ` ${T.until} ${fmtDate(s.trialEnd)}` : ''})`}
      </p>
      {isOwner && s.inGrace && (
        <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">{T.pastDue}</p>
      )}
      {isOwner && paid && s.cancelAtPeriodEnd && s.currentPeriodEnd && <p className="text-xs text-slate-600 dark:text-slate-300">{T.endsOn(fmtDate(s.currentPeriodEnd))}</p>}
      {isOwner && paid && !s.cancelAtPeriodEnd && s.currentPeriodEnd && s.status !== 'past_due' && <p className="text-xs text-slate-600 dark:text-slate-300">{T.renewsOn(fmtDate(s.currentPeriodEnd))}</p>}
      <div className="space-y-2">
        <Meter label={T.meterProjects} used={s.usage.activeProjects} max={s.limits.activeProjects} />
        <Meter label={T.meterPeople} used={s.usage.people} max={s.limits.members} />
        {isOwner && me && <Meter label={T.workspacesOwned} used={me.usage.workspacesOwned} max={me.limits.workspaces} />}
      </div>
      {isOwner ? (
        <div className="flex flex-wrap gap-2">
          {!paid || !s.hasCustomer ? (
            <Link to="/pricing" className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white hover:bg-indigo-700">{T.seePlans}</Link>
          ) : (
            <button type="button" onClick={openPortal} disabled={busy} className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-60">
              {busy ? T.opening : T.manage}
            </button>
          )}
          {paid && s.hasCustomer && <Link to="/pricing" className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 px-4 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">{T.seePlans}</Link>}
          {!s.configured && <p className="text-xs text-amber-900 dark:text-amber-200">{T.notSetUp}</p>}
        </div>
      ) : (
        <p className="text-xs text-slate-600 dark:text-slate-300">{T.ownerOnly}</p>
      )}
      <div aria-live="polite">{error && <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300">{error}</p>}</div>
    </>
  );
}
