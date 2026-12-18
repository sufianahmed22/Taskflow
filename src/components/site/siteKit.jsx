import React, { useCallback, useEffect, useState } from 'react';
import api from '../../api/axios';
import { friendlyMessage } from '../../utils/friendlyError';
import { SITE_DASH_TEXT as T } from '../../content/labels';

// Loads one Site Owner endpoint. `path` may change (for example a new time range).
export function useSiteData(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setData((await api.get(path)).data.data);
    } catch (err) {
      setData(null);
      setError(friendlyMessage(err, T.loadFailed));
    } finally {
      setLoading(false);
    }
  }, [path]);
  useEffect(() => { load(); }, [load]);
  return { data, error, loading, reload: load, setData };
}

export const btn =
  'inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl text-sm font-bold focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-hidden disabled:opacity-60';

export function PageHeader({ title, intro, children }) {
  return (
    <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">{title}</h1>
        {intro && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 max-w-2xl">{intro}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}

// Shows the loading, error (with a retry button) or empty state; renders children when there is data
export function DataState({ loading, error, data, onRetry, empty = false, children }) {
  if (loading && !data) return <p role="status" className="text-sm text-slate-600 dark:text-slate-300 py-10 text-center">{T.loading}</p>;
  if (error) {
    return (
      <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 dark:border-rose-900/60 dark:bg-rose-950/40 p-4 text-sm text-rose-800 dark:text-rose-200 flex flex-wrap items-center gap-3">
        <span>{error}</span>
        <button type="button" onClick={onRetry} className={`${btn} bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-200`}>{T.retry}</button>
      </div>
    );
  }
  if (!data) return null;
  if (empty) return <p className="text-sm text-slate-600 dark:text-slate-300 py-8 text-center">{T.empty}</p>;
  return children;
}

export function Card({ title, children, className = '' }) {
  return (
    <section className={`rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900 ${className}`}>
      {title && <h2 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 mb-3">{title}</h2>}
      {children}
    </section>
  );
}

export function Stat({ label, value, hint }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <dt className="text-xs font-semibold text-slate-600 dark:text-slate-300">{label}</dt>
      <dd className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">{value}</dd>
      {hint && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{hint}</p>}
    </div>
  );
}

export function Table({ caption, head, rows }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs text-left border-collapse">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-800">
            {head.map((h) => <th key={h} scope="col" className="py-2 pr-4 font-bold text-slate-700 dark:text-slate-200">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-slate-100 dark:border-slate-800">
              {r.map((c, j) => (j === 0
                ? <th key={j} scope="row" className="py-2 pr-4 font-semibold text-slate-800 dark:text-slate-100">{c}</th>
                : <td key={j} className="py-2 pr-4 text-slate-700 dark:text-slate-200">{c}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const when = (iso) => (iso ? new Date(iso).toLocaleString() : '-');
export const bytes = (n) => {
  if (!n) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(n) / Math.log(1024)));
  return `${(n / 1024 ** i).toFixed(i ? 1 : 0)} ${units[i]}`;
};
export const duration = (sec) => {
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`;
};

export const Pill = ({ ok, children }) => (
  <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-bold ${ok
    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
    : 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800'}`}>
    {children}
  </span>
);
