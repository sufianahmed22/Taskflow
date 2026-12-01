import React, { useCallback, useEffect, useId, useState } from 'react';
import { Download } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { friendlyMessage } from '../../utils/friendlyError';
import { TIMESHEET_TEXT as T } from '../../content/labels';

const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const btn = 'min-h-[44px] px-4 rounded-xl text-xs font-bold focus:outline-hidden focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50';

// My timesheet (hours from the task timer) with send-in, plus the list of weeks waiting for an Owner or Admin
export default function Timesheet({ workspaceId, canApprove = false, members = [] }) {
  const id = useId();
  const { user } = useAuth();
  const [day, setDay] = useState(ymd(new Date()));
  const [who, setWho] = useState('');
  const [sheet, setSheet] = useState(null);
  const [pending, setPending] = useState([]);
  const [notes, setNotes] = useState({});
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const base = `/workspaces/${workspaceId}/timesheets`;

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams({ week: day });
      if (who) params.set('userId', who);
      setSheet((await api.get(`${base}?${params}`)).data.data);
      if (canApprove) setPending((await api.get(`${base}/submissions?status=submitted`)).data.data.submissions);
      setError('');
    } catch (err) { setError(friendlyMessage(err, 'We could not load the timesheet.')); }
  }, [base, day, who, canApprove]);
  useEffect(() => { load(); }, [load]);

  const run = async (fn, done) => {
    setBusy(true); setMsg(''); setError('');
    try { await fn(); setMsg(done); await load(); }
    catch (err) { setError(friendlyMessage(err, 'We could not do that.')); }
    finally { setBusy(false); }
  };

  const mine = !who || who === user?._id;
  const st = sheet?.approval?.status || 'none';
  const csv = `${api.defaults.baseURL}${base}/export.csv?week=${day}${who ? `&userId=${who}` : ''}`;

  return (
    <section aria-labelledby={`${id}-h`} className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3 print:hidden">
      <h2 id={`${id}-h`} className="text-sm font-bold">{T.title}</h2>
      <p className="text-xs text-slate-600 dark:text-slate-300">{T.intro}</p>
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor={`${id}-d`} className="block text-xs font-bold mb-1.5">{T.week}</label>
          <input id={`${id}-d`} type="date" value={day} onChange={(e) => e.target.value && setDay(e.target.value)} className="min-h-[44px] text-xs border border-slate-300 rounded-xl px-3 dark:border-slate-700" />
        </div>
        {canApprove && (
          <div>
            <label htmlFor={`${id}-p`} className="block text-xs font-bold mb-1.5">{T.person}</label>
            <select id={`${id}-p`} value={who} onChange={(e) => setWho(e.target.value)} className="min-h-[44px] text-xs border border-slate-300 rounded-xl px-3 dark:border-slate-700">
              <option value="">{T.me}</option>
              {members.filter((m) => m.user?._id !== user?._id).map((m) => <option key={m.user?._id} value={m.user?._id}>{m.user?.name}</option>)}
            </select>
          </div>
        )}
        <a href={csv} className={`${btn} inline-flex items-center gap-2 border border-slate-300 dark:border-slate-700`}><Download className="w-4 h-4" aria-hidden="true" /> {T.csv}</a>
      </div>

      <div aria-live="polite">
        {msg && <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">{msg}</p>}
        {error && <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300">{error}</p>}
      </div>

      {sheet && (
        <>
          <p className="text-xs font-semibold">{T.weekOf(sheet.week.start, sheet.week.end)}{sheet.person && !mine ? ` · ${sheet.person.name}` : ''}</p>
          {sheet.rows.length === 0 ? <p className="text-xs">{T.empty}</p> : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <caption className="sr-only">{T.caption}</caption>
                <thead><tr className="border-b border-slate-200 dark:border-slate-800">{[T.colDay, T.colProject, T.colTask, T.colHours].map((h) => <th key={h} scope="col" className="py-2 pr-4 font-bold text-slate-600 dark:text-slate-300">{h}</th>)}</tr></thead>
                <tbody>{sheet.rows.map((r) => <tr key={`${r.date}${r.taskId}`} className="border-b border-slate-100 dark:border-slate-800"><th scope="row" className="py-2 pr-4 font-semibold">{r.date}</th><td className="py-2 pr-4">{r.project}</td><td className="py-2 pr-4">{r.title}</td><td className="py-2 pr-4">{r.hours}</td></tr>)}</tbody>
              </table>
            </div>
          )}
          <p className="text-xs font-bold">{T.total(sheet.totalHours)}</p>
          <p className="text-xs">{T.status[st]}{sheet.approval?.note ? ` ${T.noteFrom(sheet.approval.note)}` : ''}</p>
          {mine && (st === 'none' || st === 'rejected') && sheet.totalHours > 0 && (
            <button type="button" disabled={busy} onClick={() => run(() => api.post(`${base}/submit`, { week: day }), T.sent)} className={`${btn} bg-indigo-600 text-white`}>{st === 'rejected' ? T.sendAgain : T.send}</button>
          )}
        </>
      )}

      {canApprove && (
        <div className="pt-2 border-t border-slate-200 space-y-2 dark:border-slate-800">
          <h3 className="text-xs font-extrabold">{T.tocheck}</h3>
          {pending.length === 0 ? <p className="text-xs">{T.tocheckNone}</p> : (
            <ul className="space-y-3">
              {pending.map((s) => (
                <li key={s.id} className="text-xs space-y-1">
                  <p><strong>{s.name}</strong> · {T.colWeek}: {s.weekStart} · {s.hours} h</p>
                  <label htmlFor={`${id}-n-${s.id}`} className="block font-bold">{T.noteLabel}</label>
                  <input id={`${id}-n-${s.id}`} value={notes[s.id] || ''} maxLength={500} onChange={(e) => setNotes({ ...notes, [s.id]: e.target.value })} className="w-full min-h-[44px] border border-slate-300 rounded-xl px-3 dark:border-slate-700" />
                  <div className="flex gap-2">
                    <button type="button" disabled={busy} onClick={() => run(() => api.post(`${base}/${s.id}/approve`, {}), T.answered)} className={`${btn} bg-emerald-600 text-white`}>{T.approve}</button>
                    <button type="button" disabled={busy || !(notes[s.id] || '').trim()} onClick={() => run(() => api.post(`${base}/${s.id}/reject`, { note: notes[s.id].trim() }), T.answered)} className={`${btn} border border-rose-300 text-rose-700 dark:border-rose-700 dark:text-rose-300`}>{T.sendBack}</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
