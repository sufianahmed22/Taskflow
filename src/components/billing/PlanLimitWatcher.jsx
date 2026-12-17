import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BILLING_TEXT as T } from '../../content/labels';

export const PLAN_LIMIT_EVENT = 'taskflow:plan-limit';

// Shows "See plans" whenever the server says a plan limit was reached (any page, any form).
export default function PlanLimitWatcher() {
  const [msg, setMsg] = useState('');
  useEffect(() => {
    const on = (e) => setMsg(e.detail?.message || T.limitDefault);
    window.addEventListener(PLAN_LIMIT_EVENT, on);
    return () => window.removeEventListener(PLAN_LIMIT_EVENT, on);
  }, []);
  if (!msg) return null;
  return (
    <div role="alert" className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-xl flex-wrap items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900 shadow-lg dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
      <span className="flex-1 min-w-[12rem]">{msg}</span>
      <Link to="/pricing" onClick={() => setMsg('')} className="inline-flex min-h-[44px] items-center rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white hover:bg-indigo-700">{T.seePlans}</Link>
      <button type="button" onClick={() => setMsg('')} className="min-h-[44px] rounded-xl px-3 text-sm font-bold underline">{T.close}</button>
    </div>
  );
}
