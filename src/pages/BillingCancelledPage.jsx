import React from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/common/SEO';
import SandboxBanner from '../components/billing/SandboxBanner';
import { BILLING_TEXT as T } from '../content/labels';

export default function BillingCancelledPage() {
  return (
    <div className="max-w-xl mx-auto p-6 space-y-4">
      <SEO title="Checkout cancelled | TaskFlow" description="Nothing was charged." />
      <SandboxBanner />
      <h1 className="text-xl font-black text-slate-900 dark:text-slate-100">{T.cancelledTitle}</h1>
      <p className="text-sm text-slate-700 dark:text-slate-200">{T.cancelledText}</p>
      <div className="flex flex-wrap gap-2">
        <Link to="/pricing" className="inline-flex min-h-[44px] items-center rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white hover:bg-indigo-700">{T.seePlans}</Link>
        <Link to="/settings" className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 px-4 text-sm font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">{T.backToSettings}</Link>
      </div>
    </div>
  );
}
