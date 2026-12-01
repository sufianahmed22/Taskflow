import React, { useId, useState } from 'react';
import api from '../../api/axios';
import { useWorkspace } from '../../context/WorkspaceContext';
import { friendlyMessage } from '../../utils/friendlyError';
import { FEEDBACK_TEXT as T } from '../../content/labels';

const btn = 'min-h-[44px] px-4 rounded-xl text-xs font-bold focus:outline-hidden focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50';

// The feedback form, shown on its own page (no pop-up). Only the note, the kind, an optional page path
// and the workspace are sent. `fromPath` is the page the person was on before opening this one.
export default function FeedbackForm({ fromPath = '' }) {
  const id = useId();
  const { currentWorkspace } = useWorkspace();
  const [kind, setKind] = useState('idea');
  const [note, setNote] = useState('');
  const [withPath, setWithPath] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const valid = note.trim().length >= 10 && note.length <= 2000;

  const reset = () => { setDone(false); setError(''); setNote(''); setKind('idea'); setWithPath(false); };

  const submit = async (e) => {
    e.preventDefault();
    if (!valid || busy) return;
    setBusy(true); setError('');
    try {
      await api.post('/feedback', {
        kind,
        note: note.trim(),
        ...(withPath && fromPath ? { pagePath: fromPath.slice(0, 200) } : {}),
        ...(currentWorkspace?._id ? { workspaceId: currentWorkspace._id } : {}),
      });
      setDone(true);
    } catch (err) { setError(friendlyMessage(err, 'We could not send your note.')); }
    finally { setBusy(false); }
  };

  if (done) {
    return (
      <div className="space-y-4">
        <p role="status" className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">{T.thanks}</p>
        <button type="button" onClick={reset} className={`${btn} bg-indigo-600 text-white`}>{T.another}</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5 max-w-2xl">
      <fieldset>
        <legend className="text-xs font-bold mb-1.5">{T.kind}</legend>
        <div className="flex flex-wrap gap-2">
          {Object.entries(T.kinds).map(([k, label]) => (
            <label key={k} className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-semibold cursor-pointer has-[:checked]:bg-indigo-50 dark:has-[:checked]:bg-indigo-950 has-[:checked]:border-indigo-500">
              <input type="radio" name={`${id}-kind`} value={k} checked={kind === k} onChange={() => setKind(k)} className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> {label}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor={`${id}-note`} className="block text-xs font-bold mb-1.5">{T.note}</label>
        <textarea
          id={`${id}-note`}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={8}
          maxLength={2000}
          aria-describedby={`${id}-count`}
          className="w-full text-sm border border-slate-300 dark:border-slate-600 dark:bg-slate-900 rounded-xl p-3 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/40"
        />
        <p id={`${id}-count`} className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">{T.count(note.length)}{note.trim().length > 0 && note.trim().length < 10 ? ` · ${T.min}` : ''}</p>
      </div>
      {fromPath && (
        <label className="flex items-center gap-2 min-h-[44px] text-xs font-semibold cursor-pointer">
          <input type="checkbox" checked={withPath} onChange={(e) => setWithPath(e.target.checked)} className="w-5 h-5 rounded text-indigo-600 dark:text-indigo-400" /> {T.includePath(fromPath)}
        </label>
      )}
      <p className="text-[11px] text-slate-600 dark:text-slate-300">{T.privacy}</p>
      {error && <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300">{error}</p>}
      <button type="submit" disabled={!valid || busy} className={`${btn} bg-indigo-600 text-white`}>{busy ? T.sending : T.send}</button>
    </form>
  );
}
