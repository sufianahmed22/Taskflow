import React, { useCallback, useEffect, useId, useState } from 'react';
import { Bookmark, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import { useConfirm } from '../ui/ConfirmDialog';
import { friendlyMessage } from '../../utils/friendlyError';
import { WORK_TEXT as T } from '../../content/labels';

const btn = 'min-h-[44px] px-4 rounded-xl text-xs font-bold focus:outline-hidden focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50';

// "Views" menu on the Tasks page: ready-made views plus the person's own saved filters
export default function ViewsMenu({ workspaceId, currentFilters, hasFilters, onApply, readOnly = false }) {
  const id = useId();
  const confirm = useConfirm();
  const [open, setOpen] = useState(false);
  const [data, setData] = useState({ presets: [], views: [], max: 20 });
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!workspaceId) return;
    try { setData((await api.get(`/workspaces/${workspaceId}/views`)).data.data); }
    catch (err) { setError(friendlyMessage(err, 'We could not load your views.')); }
  }, [workspaceId]);
  useEffect(() => { if (open) load(); }, [open, load]);

  const apply = (v) => { onApply(v.filters || {}); setMsg(T.applied(v.name)); setError(''); };
  const save = async (e) => {
    e.preventDefault();
    setBusy(true); setError(''); setMsg('');
    try {
      await api.post(`/workspaces/${workspaceId}/views`, { name: name.trim(), filters: currentFilters });
      setName(''); setNaming(false); setMsg(T.saved); await load();
    } catch (err) { setError(friendlyMessage(err, 'We could not save the view.')); }
    finally { setBusy(false); }
  };
  const remove = async (v) => {
    if (!(await confirm({ title: T.remove(v.name), message: 'You can save it again later.', confirmLabel: 'Remove', danger: true }))) return;
    setError(''); setMsg('');
    try { await api.delete(`/workspaces/${workspaceId}/views/${v.id}`); setMsg(T.removed); await load(); }
    catch (err) { setError(friendlyMessage(err, 'We could not remove the view.')); }
  };

  return (
    <div className="relative">
      <button type="button" aria-expanded={open} aria-controls={`${id}-panel`} onClick={() => setOpen((o) => !o)}
        className={`${btn} inline-flex items-center gap-2 bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-slate-800/60 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800`}>
        <Bookmark className="w-4 h-4" aria-hidden="true" /> {T.views}
      </button>
      {open && (
        <div id={`${id}-panel`} className="absolute z-30 mt-2 w-[min(320px,calc(100vw-2rem))] max-h-[70vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 shadow-xl space-y-3 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-[11px] text-slate-600 dark:text-slate-300">{T.viewsHelp}</p>
          <section aria-labelledby={`${id}-p`}>
            <h3 id={`${id}-p`} className="text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1 dark:text-slate-400">{T.presets}</h3>
            <ul className="space-y-1">
              {data.presets.map((v) => (
                <li key={v.id}><button type="button" onClick={() => apply(v)} className={`${btn} w-full text-left bg-slate-50 hover:bg-indigo-50 dark:bg-slate-800/60 dark:hover:bg-indigo-950/40`}>{v.name}</button></li>
              ))}
            </ul>
          </section>
          <section aria-labelledby={`${id}-m`}>
            <h3 id={`${id}-m`} className="text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1 dark:text-slate-400">{T.mine}</h3>
            {data.views.length === 0 ? <p className="text-xs text-slate-600 dark:text-slate-300">{T.noneSaved}</p> : (
              <ul className="space-y-1">
                {data.views.map((v) => (
                  <li key={v.id} className="flex items-center gap-1">
                    <button type="button" onClick={() => apply(v)} className={`${btn} flex-1 text-left bg-slate-50 hover:bg-indigo-50 truncate dark:bg-slate-800/60 dark:hover:bg-indigo-950/40`}>{v.name}</button>
                    {!readOnly && <button type="button" onClick={() => remove(v)} aria-label={T.remove(v.name)} className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-rose-600 focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:text-rose-400"><Trash2 className="w-4 h-4" aria-hidden="true" /></button>}
                  </li>
                ))}
              </ul>
            )}
          </section>
          {!readOnly && (naming ? (
            <form onSubmit={save} className="space-y-2">
              <label htmlFor={`${id}-n`} className="block text-xs font-bold">{T.nameLabel}</label>
              <input id={`${id}-n`} value={name} maxLength={60} onChange={(e) => setName(e.target.value)} required className="w-full min-h-[44px] text-xs border border-slate-300 rounded-xl px-3 dark:border-slate-700" />
              <div className="flex gap-2">
                <button type="submit" disabled={busy || !name.trim()} className={`${btn} bg-indigo-600 text-white`}>{T.save}</button>
                <button type="button" onClick={() => setNaming(false)} className={`${btn} border border-slate-300 dark:border-slate-700`}>{T.cancel}</button>
              </div>
            </form>
          ) : (
            <button type="button" disabled={!hasFilters || data.views.length >= data.max} onClick={() => setNaming(true)} className={`${btn} w-full border border-indigo-300 text-indigo-700 dark:border-indigo-700 dark:text-indigo-300`}>{T.saveCurrent}</button>
          ))}
          {data.views.length >= data.max && <p className="text-[11px] text-slate-600 dark:text-slate-300">{T.limit(data.max)}</p>}
          <div aria-live="polite">
            {msg && <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">{msg}</p>}
            {error && <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300">{error}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
