import React, { useCallback, useEffect, useId, useState } from 'react';
import api from '../../api/axios';
import { friendlyMessage } from '../../utils/friendlyError';
import { WORKLOAD_TEXT as T } from '../../content/labels';

const MARK = { over: '▲', near: '●', ok: '✓' };
const TONE = { over: 'text-rose-800 bg-rose-50 border-rose-300 dark:text-rose-300 dark:bg-rose-950/40 dark:border-rose-700', near: 'text-amber-900 bg-amber-50 border-amber-300 dark:text-amber-200 dark:bg-amber-950/40 dark:border-amber-700', ok: 'text-emerald-800 bg-emerald-50 border-emerald-300 dark:text-emerald-300 dark:bg-emerald-950/40 dark:border-emerald-700' };

// How many open tasks each person has. The state is always written in words, never only in colour.
export default function Workload({ workspaceId, isOwner = false }) {
  const id = useId();
  const [data, setData] = useState(null);
  const [limit, setLimit] = useState('');
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get(`/workspaces/${workspaceId}/workload`);
      setData(res.data.data);
      setLimit(String(res.data.data.limit));
      setError('');
    } catch (err) { setError(friendlyMessage(err, 'We could not load the workload.')); }
  }, [workspaceId]);
  useEffect(() => { load(); }, [load]);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true); setMsg(''); setError('');
    try {
      await api.patch(`/workspaces/${workspaceId}/workload-limit`, { limit: Number(limit) });
      setMsg(T.saved);
      await load();
    } catch (err) { setError(friendlyMessage(err, 'We could not save the limit.')); }
    finally { setBusy(false); }
  };
  const valid = /^\d{1,3}$/.test(limit) && Number(limit) >= 1 && Number(limit) <= 100;

  return (
    <section aria-labelledby={`${id}-h`} className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3">
      <h2 id={`${id}-h`} className="text-sm font-bold">{T.title}</h2>
      <p className="text-xs text-slate-600 dark:text-slate-300">{T.intro}</p>
      {isOwner && data && (
        <form onSubmit={save} className="flex flex-wrap items-end gap-2 print:hidden">
          <div>
            <label htmlFor={`${id}-l`} className="block text-xs font-bold mb-1.5">{T.limitLabel}</label>
            <input id={`${id}-l`} inputMode="numeric" value={limit} onChange={(e) => setLimit(e.target.value)} className="w-24 min-h-[44px] text-xs border border-slate-300 rounded-xl px-3 dark:border-slate-700" aria-invalid={!valid} />
          </div>
          <button type="submit" disabled={busy || !valid} className="min-h-[44px] px-4 rounded-xl text-xs font-bold bg-indigo-600 text-white disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-indigo-500">{T.saveLimit}</button>
        </form>
      )}
      <div aria-live="polite">
        {!data && !error && <p className="text-xs">{T.loading}</p>}
        {msg && <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">{msg}</p>}
        {error && <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300">{error}</p>}
      </div>
      {data && (data.people.length === 0 ? <p className="text-xs">{T.none}</p> : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <caption className="sr-only">{T.caption}</caption>
            <thead><tr className="border-b border-slate-200 dark:border-slate-800">{[T.colName, T.colOpen, T.colLate, T.colWeek, T.colState].map((h) => <th key={h} scope="col" className="py-2 pr-4 font-bold text-slate-600 dark:text-slate-300">{h}</th>)}</tr></thead>
            <tbody>
              {data.people.map((p) => (
                <tr key={p.userId} className="border-b border-slate-100 dark:border-slate-800">
                  <th scope="row" className="py-2 pr-4 font-semibold">{p.name}</th>
                  <td className="py-2 pr-4">{p.open}</td>
                  <td className="py-2 pr-4">{p.overdue}</td>
                  <td className="py-2 pr-4">{p.dueThisWeek}</td>
                  <td className="py-2 pr-4"><span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border font-bold ${TONE[p.status]}`}><span aria-hidden="true">{MARK[p.status]}</span> {T.states[p.status]}</span> <span className="sr-only">{p.statusText}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </section>
  );
}
