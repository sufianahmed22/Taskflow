import React, { useId, useState } from 'react';
import api from '../../api/axios';
import { useConfirm } from '../ui/ConfirmDialog';
import { friendlyMessage } from '../../utils/friendlyError';
import { WORK_TEXT as T } from '../../content/labels';

const field = 'min-h-[44px] text-xs font-medium bg-white border border-slate-300 rounded-xl px-3 dark:bg-slate-900 dark:border-slate-700';
const COLUMNS = [['todo', 'To Do'], ['in-progress', 'In Progress'], ['in-review', 'Waiting for review'], ['done', 'Done']];
const PRIORITIES = ['low', 'medium', 'high', 'urgent'];
const NEEDS_VALUE = ['move', 'assign', 'unassign', 'priority'];

// Bottom bar shown while selecting tasks. Selected tasks may be in several projects: one request per project.
export default function BulkBar({ selected, members = [], onDone, onCancel }) {
  const id = useId();
  const confirm = useConfirm();
  const [action, setAction] = useState('move');
  const [value, setValue] = useState('todo');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState(null);

  const choose = (a) => {
    setAction(a);
    setValue(a === 'move' ? 'todo' : a === 'priority' ? 'medium' : '');
  };

  const run = async () => {
    if (action === 'delete' && !(await confirm({ title: T.confirmDelete(selected.length), message: 'The tasks, their comments and files are removed for everyone.', confirmLabel: 'Delete', danger: true }))) return;
    setBusy(true); setError(''); setSummary(null);
    const byProject = new Map();
    selected.forEach((t) => {
      const pid = t.projectId?._id || t.projectId;
      byProject.set(pid, [...(byProject.get(pid) || []), t]);
    });
    const results = [];
    try {
      for (const [pid, tasks] of byProject) {
        const res = await api.post(`/projects/${pid}/tasks/bulk`, { taskIds: tasks.map((t) => t._id), action, ...(NEEDS_VALUE.includes(action) ? { value } : {}) });
        results.push(...res.data.data.results);
      }
    } catch (err) {
      setError(friendlyMessage(err, 'We could not change the tasks.'));
    }
    const ok = results.filter((r) => r.ok).length;
    const failed = results.filter((r) => !r.ok);
    if (results.length) setSummary({ ok, failed });
    setBusy(false);
    if (results.length) onDone?.(ok);
  };

  const disabled = busy || selected.length === 0 || (NEEDS_VALUE.includes(action) && !value);
  return (
    <div role="region" aria-label="Change several tasks" className="fixed inset-x-0 bottom-0 z-40 bg-white border-t border-slate-200 shadow-2xl p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] dark:bg-slate-900 dark:border-slate-800">
      <div className="max-w-5xl mx-auto space-y-2">
        <div className="flex flex-wrap items-end gap-2">
          <p className="text-xs font-bold text-slate-800 self-center dark:text-slate-100" aria-live="polite">{T.selectedCount(selected.length)}</p>
          <div>
            <label htmlFor={`${id}-a`} className="block text-[11px] font-bold mb-1">{T.action}</label>
            <select id={`${id}-a`} value={action} onChange={(e) => choose(e.target.value)} className={field}>
              {Object.entries(T.actions).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          {action === 'move' && (
            <div><label htmlFor={`${id}-v`} className="block text-[11px] font-bold mb-1">{T.column}</label>
              <select id={`${id}-v`} value={value} onChange={(e) => setValue(e.target.value)} className={field}>{COLUMNS.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
          )}
          {action === 'priority' && (
            <div><label htmlFor={`${id}-v`} className="block text-[11px] font-bold mb-1">{T.priority}</label>
              <select id={`${id}-v`} value={value} onChange={(e) => setValue(e.target.value)} className={field}>{PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}</select></div>
          )}
          {(action === 'assign' || action === 'unassign') && (
            <div><label htmlFor={`${id}-v`} className="block text-[11px] font-bold mb-1">{T.person}</label>
              <select id={`${id}-v`} value={value} onChange={(e) => setValue(e.target.value)} className={field}>
                <option value="">—</option>
                {members.map((m) => <option key={m.user?._id} value={m.user?._id}>{m.user?.name}</option>)}
              </select></div>
          )}
          <button type="button" onClick={run} disabled={disabled} className="min-h-[44px] px-4 rounded-xl text-xs font-bold bg-indigo-600 text-white disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-indigo-500">{busy ? T.working : T.apply}</button>
          <button type="button" onClick={onCancel} className="min-h-[44px] px-4 rounded-xl text-xs font-bold border border-slate-300 focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700">{T.doneSelecting}</button>
        </div>
        <div aria-live="polite" className="text-xs">
          {error && <p role="alert" className="font-medium text-rose-700 dark:text-rose-300">{error}</p>}
          {summary && <p className="font-semibold text-slate-800 dark:text-slate-100">{T.result(summary.ok, summary.failed.length)}</p>}
          {summary?.failed.length > 0 && (
            <div>
              <p className="font-bold text-rose-700 dark:text-rose-300">{T.failedList}</p>
              <ul className="list-disc pl-5 max-h-24 overflow-y-auto">{summary.failed.map((f) => <li key={f.taskId}>{f.title ? `"${f.title}": ` : ''}{f.message}</li>)}</ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
