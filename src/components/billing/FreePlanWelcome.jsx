import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDemo } from '../../context/DemoContext';
import { useMyBilling } from '../../hooks/useBilling';
import { BILLING_TEXT as T } from '../../content/labels';

const keyFor = (userId) => `taskflow_plan_welcome_${userId}`;
const seen = (userId) => { try { return localStorage.getItem(keyFor(userId)) === '1'; } catch { return false; } };
const remember = (userId) => { try { localStorage.setItem(keyFor(userId), '1'); } catch { /* private mode: it just shows again */ } };

// One-time card for an Owner on the Free plan: what the plan allows and where to get more.
export default function FreePlanWelcome() {
  const { user } = useAuth();
  const { active: demo } = useDemo();
  const off = demo || !user || user.isSuperAdmin || user.isSiteOwner || user.accountType === 'member';
  const { data: me } = useMyBilling(user?._id, !off);
  const [hidden, setHidden] = useState(() => (user?._id ? seen(user._id) : true));
  if (off || !me || me.plan !== 'free' || hidden) return null;
  const close = () => { remember(user._id); setHidden(true); };
  return (
    <section aria-label={T.welcomeTitle} className="flex flex-wrap items-start gap-3 rounded-2xl border border-indigo-200 bg-indigo-50 p-4 text-sm text-slate-700 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-slate-200">
      <div className="flex-1 min-w-[14rem] space-y-1">
        <p className="font-black text-slate-900 dark:text-slate-100">{T.welcomeTitle}</p>
        <p>{T.welcomeText(me.limits)}</p>
        <Link to="/pricing" className="inline-flex min-h-[44px] items-center font-bold text-indigo-700 underline dark:text-indigo-300">{T.seePlans}</Link>
      </div>
      <button type="button" onClick={close} aria-label={T.close} className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-indigo-100 dark:text-slate-300 dark:hover:bg-indigo-900/50"><X className="w-4 h-4" aria-hidden="true" /></button>
    </section>
  );
}
