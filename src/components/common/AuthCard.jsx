import React from 'react';
import { Layers } from 'lucide-react';
import SEO from './SEO';

// Shared frame for the small account pages (forgot password, new password, confirm email).
export default function AuthCard({ title, intro, seoTitle, children }) {
  return (
    <div className="py-12 sm:py-16 px-4 sm:px-6 antialiased max-w-md mx-auto">
      <SEO title={`${seoTitle || title} | TaskFlow`} description={intro || title} />
      <div className="text-center">
        <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg mx-auto mb-4" aria-hidden="true">
          <Layers className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">{title}</h1>
        {intro && <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{intro}</p>}
      </div>
      <div className="mt-8 bg-white dark:bg-slate-900 py-8 px-6 shadow-sm border border-slate-200/80 dark:border-slate-800 rounded-3xl space-y-5">
        {children}
      </div>
    </div>
  );
}

export function Notice({ kind = 'error', children }) {
  const styles =
    kind === 'error'
      ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/60 text-rose-800 dark:text-rose-300'
      : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/60 text-emerald-800 dark:text-emerald-300';
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={`p-3.5 border rounded-xl text-sm ${styles}`}>
      {children}
    </div>
  );
}
