import React, { useEffect, useId, useState } from 'react';
import { CalendarClock } from 'lucide-react';
import api from '../../api/axios';
import { friendlyMessage } from '../../utils/friendlyError';
import { WEEKLY_TEXT as T } from '../../content/labels';

// Owner-only card: switch the Monday summary email on or off
export default function WeeklySummaryCard() {
  const id = useId();
  const [state, setState] = useState(null);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    api.get('/users/me/weekly-summary').then((r) => alive && setState(r.data.data)).catch((err) => alive && setError(friendlyMessage(err, 'We could not load this choice.')));
    return () => { alive = false; };
  }, []);

  if (state && !state.ownsWorkspace) return null;
  const change = async (enabled) => {
    const before = state;
    setState({ ...state, enabled });
    setMsg(''); setError('');
    try { await api.patch('/users/me/weekly-summary', { enabled }); setMsg(T.saved); }
    catch (err) { setState(before); setError(friendlyMessage(err, 'We could not save that.')); }
  };

  return (
    <section aria-labelledby={`${id}-h`} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-2xs">
      <div className="flex items-start gap-3">
        <CalendarClock className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5 dark:text-indigo-400" aria-hidden="true" />
        <div className="flex-1 min-w-0">
          <h2 id={`${id}-h`} className="text-sm font-black text-slate-900 dark:text-slate-100">{T.title}</h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{T.intro}</p>
          {state && !state.emailAvailable && <p className="mt-2 text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 dark:text-amber-200 dark:bg-amber-950/40 dark:border-amber-800">{T.noEmail}</p>}
          {state && (
            <label className="mt-3 flex items-center gap-3 min-h-[44px] cursor-pointer">
              <input type="checkbox" checked={state.enabled} onChange={(e) => change(e.target.checked)} className="w-5 h-5 rounded text-indigo-600 dark:text-indigo-400" />
              <span className="text-sm font-semibold">{T.label}</span>
            </label>
          )}
          <div aria-live="polite">
            {msg && <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">{msg}</p>}
            {error && <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300">{error}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
