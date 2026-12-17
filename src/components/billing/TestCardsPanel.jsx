import React, { useState } from 'react';
import { Copy, Check, CreditCard } from 'lucide-react';
import { useTestCards } from '../../hooks/useBilling';
import { BILLING_TEXT as T } from '../../content/labels';

const OUTCOME = {
  success: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-800',
  check: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/40 dark:text-sky-200 dark:border-sky-800',
  declined: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/40 dark:text-rose-200 dark:border-rose-800',
  'fails-later': 'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-800',
};

// The example cards people can type into the Stripe form. All of them are TEST cards.
export default function TestCardsPanel() {
  const { data, isLoading, isError, refetch } = useTestCards();
  const [copied, setCopied] = useState('');

  const copy = async (card) => {
    try {
      await navigator.clipboard.writeText(card.number);
      setCopied(card.id);
      setTimeout(() => setCopied((c) => (c === card.id ? '' : c)), 2000);
    } catch {
      setCopied('');
    }
  };

  return (
    <section aria-labelledby="test-cards-h" className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
      <h2 id="test-cards-h" className="flex items-center gap-2 text-base font-black text-slate-900 dark:text-slate-100">
        <CreditCard className="w-4 h-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
        {T.cardsTitle}
      </h2>
      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{T.cardsIntro}</p>

      {data?.hint && (
        <ul className="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-300">
          <li><span className="font-bold">{T.cardsExpiry}:</span> {data.hint.expiry}</li>
          <li><span className="font-bold">{T.cardsCvc}:</span> {data.hint.cvc}</li>
          <li><span className="font-bold">{T.cardsZip}:</span> {data.hint.postcode}</li>
        </ul>
      )}

      {isLoading && <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{T.loading}</p>}
      {isError && (
        <p role="alert" className="mt-3 text-xs font-medium text-rose-700 dark:text-rose-300">
          {T.cardsError}{' '}
          <button type="button" onClick={() => refetch()} className="underline min-h-[44px] font-bold">{T.tryAgain}</button>
        </p>
      )}

      <ul className="mt-3 space-y-2">
        {(data?.cards || []).map((card) => (
          <li key={card.id} className="rounded-2xl border border-slate-200 p-3 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100">{card.brand}</p>
                <p className="font-mono text-sm tracking-wide text-slate-800 dark:text-slate-100">{card.number}</p>
              </div>
              <button
                type="button"
                onClick={() => copy(card)}
                aria-label={`${T.copy} ${card.brand} ${card.number}`}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-xl border border-slate-300 px-3 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {copied === card.id ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
                {copied === card.id ? T.copied : T.copy}
              </button>
            </div>
            <p className={`mt-2 inline-block rounded-lg border px-2 py-1 text-[11px] font-semibold ${OUTCOME[card.outcome] || OUTCOME.success}`}>{card.note}</p>
          </li>
        ))}
      </ul>
      <p className="sr-only" aria-live="polite">{copied ? T.copied : ''}</p>
    </section>
  );
}
