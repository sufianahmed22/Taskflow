import React, { useEffect, useId, useState } from 'react';
import { Lock, X } from 'lucide-react';
import api from '../../api/axios';
import { friendlyMessage } from '../../utils/friendlyError';
import { WORK_TEXT as T } from '../../content/labels';

export const openBlockers = (task) => (task?.blockedBy || []).filter((b) => b && b.status !== 'done');

// "Waits for" box on a task: which tasks must be done first
export default function TaskBlockers({ task, canEdit, onSaved }) {
  const id = useId();
  const list = (task.blockedBy || []).filter((b) => b && typeof b === 'object');
  const [choices, setChoices] = useState([]);
  const [pick, setPick] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const projectId = task.projectId?._id || task.projectId;

  useEffect(() => {
    if (!canEdit || !projectId) return;
    api.get(`/projects/${projectId}/tasks`).then((r) => setChoices(r.data.data.tasks || [])).catch(() => {});
  }, [canEdit, projectId]);

  if (!canEdit && list.length === 0) return null;
  const taken = new Set(list.map((b) => b._id));
  const options = choices.filter((c) => c._id !== task._id && !taken.has(c._id));

  const save = async (ids) => {
    setBusy(true); setError('');
    try {
      const res = await api.patch(`/tasks/${task._id}`, { blockedBy: ids });
      onSaved?.(res.data.data.task);
      setPick('');
    } catch (err) { setError(friendlyMessage(err, 'We could not save this.')); }
    finally { setBusy(false); }
  };

  return (
    <section aria-labelledby={`${id}-h`} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 dark:bg-slate-800/60 dark:border-slate-800">
      <h3 id={`${id}-h`} className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5 dark:text-slate-100"><Lock className="w-4 h-4" aria-hidden="true" /> {T.blockedTitle}</h3>
      {list.length === 0 ? <p className="text-xs text-slate-600 dark:text-slate-300">{T.blockedNone}</p> : (
        <ul className="space-y-1">
          {list.map((b) => (
            <li key={b._id} className="flex items-center justify-between gap-2 text-xs">
              <span><span className="font-semibold">{b.title}</span> — {b.status === 'done' ? T.blockedDone : T.blockedOpen}</span>
              {canEdit && <button type="button" disabled={busy} onClick={() => save(list.filter((x) => x._id !== b._id).map((x) => x._id))} aria-label={T.blockedRemove(b.title)} className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-500 hover:text-rose-600 focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:text-rose-400"><X className="w-4 h-4" aria-hidden="true" /></button>}
            </li>
          ))}
        </ul>
      )}
      {canEdit && list.length < 10 && (
        <div className="flex flex-wrap items-end gap-2">
          <div className="flex-1 min-w-[180px]">
            <label htmlFor={`${id}-s`} className="block text-[11px] font-bold mb-1">{T.blockedAdd}</label>
            <select id={`${id}-s`} value={pick} onChange={(e) => setPick(e.target.value)} className="w-full min-h-[44px] text-xs bg-white border border-slate-300 rounded-xl px-3 dark:bg-slate-900 dark:border-slate-700">
              <option value="">{T.blockedPick}</option>
              {options.map((o) => <option key={o._id} value={o._id}>{o.title}</option>)}
            </select>
          </div>
          <button type="button" disabled={!pick || busy} onClick={() => save([...list.map((b) => b._id), pick])} className="min-h-[44px] px-4 rounded-xl text-xs font-bold bg-indigo-600 text-white disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-indigo-500">Add</button>
        </div>
      )}
      <p className="text-[11px] text-slate-600 dark:text-slate-300">{T.blockedLock} {T.blockedMax}</p>
      {error && <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300">{error}</p>}
    </section>
  );
}
