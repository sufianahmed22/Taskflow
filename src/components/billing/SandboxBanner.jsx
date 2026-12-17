import React from 'react';
import { FlaskConical } from 'lucide-react';
import { BILLING_TEXT as T } from '../../content/labels';

// Shown on every billing screen. The server only works with Stripe TEST keys, so no real money moves.
export default function SandboxBanner({ className = '' }) {
  return (
    <div role="note" className={`flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs sm:text-sm font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200 ${className}`}>
      <FlaskConical className="w-4 h-4 mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
      <span>{T.sandbox}</span>
    </div>
  );
}
