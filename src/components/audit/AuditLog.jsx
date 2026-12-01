import React, { useCallback, useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { friendlyMessage } from '../../utils/friendlyError';
import { AUDIT_TEXT as T } from '../../content/labels';

const field = 'text-xs font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 min-h-[44px] w-full focus:outline-hidden focus:ring-2 focus:ring-indigo-500/40';
const btn = 'inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl text-xs font-bold focus:outline-hidden focus-visible:ring-2 focus-visible:ring-indigo-500';
const EMPTY = { userId: '', projectId: '', action: '', from: '', to: '' };

// Owner/Admin audit screen: who did what, with filters, paging and a CSV download
export default function AuditLog() {
  const { user } = useAuth();
  const { currentWorkspace, members } = useWorkspace();
  const wsId = currentWorkspace?._id;
  const allowed = user?.isSuperAdmin || ['owner', 'admin'].includes(currentWorkspace?.role);
  const [form, setForm] = useState(EMPTY);
  const [applied, setApplied] = useState(EMPTY);
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const qs = useCallback((extra = {}) => {
    const p = new URLSearchParams();
    Object.entries({ ...applied, ...extra }).forEach(([k, v]) => v && p.set(k, v));
    return p.toString();
  }, [applied]);

  useEffect(() => {
    if (!wsId || !allowed) return;
    api.get(`/workspaces/${wsId}/projects`).then((r) => setProjects(r.data.data.projects || [])).catch(() => {});
  }, [wsId, allowed]);

  useEffect(() => {
    if (!wsId || !allowed) return undefined;
    let alive = true;
    setLoading(true);
    setError('');
    api.get(`/workspaces/${wsId}/activities?${qs({ page, limit: 20 })}`)
      .then((res) => alive && setData(res.data.data))
      .catch((err) => { if (alive) { setData(null); setError(friendlyMessage(err, 'We could not load the activity log.')); } })
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [wsId, allowed, qs, page]);

  if (!allowed) return <p role="alert" className="p-6 text-sm">{T.noAccess}</p>;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const rows = data?.activities || [];
  const pg = data?.pagination;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{T.title}</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">{T.intro}</p>
      </header>

      <form onSubmit={(e) => { e.preventDefault(); setPage(1); setApplied(form); }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
        <div>
          <label htmlFor="au-person" className="block text-xs font-bold mb-1.5">{T.person}</label>
          <select id="au-person" value={form.userId} onChange={set('userId')} className={field}>
            <option value="">{T.allPeople}</option>
            {(members || []).map((m) => <option key={m.user?._id} value={m.user?._id}>{m.user?.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="au-project" className="block text-xs font-bold mb-1.5">{T.project}</label>
          <select id="au-project" value={form.projectId} onChange={set('projectId')} className={field}>
            <option value="">{T.allProjects}</option>
            {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="au-action" className="block text-xs font-bold mb-1.5">{T.action}</label>
          <select id="au-action" value={form.action} onChange={set('action')} className={field}>
            <option value="">{T.allActions}</option>
            {Object.entries(T.actions).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="au-from" className="block text-xs font-bold mb-1.5">{T.from}</label>
          <input id="au-from" type="date" value={form.from} max={form.to || undefined} onChange={set('from')} className={field} />
        </div>
        <div>
          <label htmlFor="au-to" className="block text-xs font-bold mb-1.5">{T.to}</label>
          <input id="au-to" type="date" value={form.to} min={form.from || undefined} onChange={set('to')} className={field} />
        </div>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-5">
          <button type="submit" className={`${btn} bg-indigo-600 text-white`}>{T.show}</button>
          <button type="button" onClick={() => { setForm(EMPTY); setApplied(EMPTY); setPage(1); }} className={`${btn} border border-slate-300 dark:border-slate-600`}>{T.reset}</button>
          <a href={`${api.defaults.baseURL}/workspaces/${wsId}/activities/export.csv?${qs()}`} className={`${btn} bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100`}>
            <Download className="w-4 h-4" aria-hidden="true" /> {T.download}
          </a>
        </div>
      </form>

      <div aria-live="polite">
        {loading && <p className="text-sm">{T.loading}</p>}
        {error && <p role="alert" className="text-sm font-medium text-rose-700 dark:text-rose-300">{error}</p>}
        {data && !loading && rows.length === 0 && <p className="text-sm">{T.none}</p>}
      </div>

      {rows.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
          <table className="w-full text-xs text-left border-collapse">
            <caption className="sr-only">{T.caption}</caption>
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700">
                {[T.colWhen, T.colPerson, T.colWhat, T.colProject, T.colTask].map((h) => <th key={h} scope="col" className="py-2 pr-4 font-bold text-slate-600 dark:text-slate-300">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a._id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="py-2 pr-4 whitespace-nowrap">{new Date(a.createdAt).toLocaleString()}</td>
                  <td className="py-2 pr-4">{a.actorId?.name || '—'}</td>
                  <td className="py-2 pr-4">{T.actions[a.action] || a.action}</td>
                  <td className="py-2 pr-4">{a.projectId?.name || '—'}</td>
                  <td className="py-2 pr-4">{a.taskId?.title || a.metadata?.taskTitle || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pg && pg.totalPages > 1 && (
        <nav aria-label={T.title} className="flex items-center gap-3">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className={`${btn} border border-slate-300 dark:border-slate-600 disabled:opacity-50`}>{T.newer}</button>
          <span className="text-xs font-semibold">{T.pageOf(pg.page, pg.totalPages)}</span>
          <button type="button" disabled={page >= pg.totalPages} onClick={() => setPage(page + 1)} className={`${btn} border border-slate-300 dark:border-slate-600 disabled:opacity-50`}>{T.older}</button>
        </nav>
      )}
    </div>
  );
}
