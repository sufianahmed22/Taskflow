import React from 'react';
import { Link } from 'react-router-dom';
import { BILLING_TEXT as T } from '../../content/labels';

// A one-line "x of y used" note with a "See plans" link, shown beside a button that is switched off at the limit.
export default function LimitNote({ text, full }) {
  if (!text) return null;
  return (
    <p className={`text-xs ${full ? 'font-semibold text-amber-900 dark:text-amber-200' : 'text-slate-500 dark:text-slate-400'}`}>
      {text}{' '}
      {full && <Link to="/pricing" className="inline-flex min-h-[44px] items-center font-bold text-indigo-700 underline dark:text-indigo-300">{T.seePlans}</Link>}
    </p>
  );
}
