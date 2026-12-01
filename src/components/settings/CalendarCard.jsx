import React, { useEffect, useId, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import api from '../../api/axios';
import { useConfirm } from '../ui/ConfirmDialog';
import { friendlyMessage } from '../../utils/friendlyError';
import { CALENDAR_TEXT as T } from '../../content/labels';

// "Calendar" card for the Settings page: a private link that calendar apps can subscribe to.
export default function CalendarCard({ readOnly = false }) {
  const id = useId();
  const confirm = useConfirm();
  const [enabled, setEnabled] = useState(null);
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (readOnly) return undefined;
    let alive = true;
    api
      .get('/users/me/calendar')
      .then((res) => alive && setEnabled(Boolean(res.data.data.enabled)))
      .catch((err) => alive && setError(friendlyMessage(err, 'We could not load the calendar link.')));
    return () => {
      alive = false;
    };
  }, [readOnly]);

  const run = async (fn) => {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await fn();
    } catch (err) {
      setError(friendlyMessage(err, 'Something went wrong. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  const make = () =>
    run(async () => {
      const res = await api.post('/users/me/calendar');
      setUrl(res.data.data.url);
      setEnabled(true);
    });

  const renew = async () => {
    if (!(await confirm({ title: T.confirmNewTitle, message: T.confirmNewMessage, confirmLabel: T.newLink }))) return;
    make();
  };

  const turnOff = async () => {
    if (!(await confirm({ title: T.confirmOffTitle, message: T.confirmOffMessage, confirmLabel: T.turnOff, danger: true }))) return;
    run(async () => {
      await api.delete('/users/me/calendar');
      setEnabled(false);
      setUrl('');
      setMessage(T.turnedOff);
    });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setMessage(T.copied);
    } catch {
      setMessage(T.copyFailed);
    }
  };

  const btn = 'min-h-[44px] px-4 rounded-xl text-xs font-bold focus:outline-hidden focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50';
  const secondary = `${btn} bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100`;

  return (
    <section aria-labelledby={`${id}-h`} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 space-y-3">
      <h2 id={`${id}-h`} className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <CalendarDays className="w-5 h-5" aria-hidden="true" /> {T.title}
      </h2>
      <p className="text-sm text-slate-600 dark:text-slate-300">{T.intro}</p>

      {readOnly ? (
        <p className="text-sm">{T.readOnly}</p>
      ) : enabled === null && !error ? (
        <p className="text-sm">…</p>
      ) : (
        <>
          <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">{T.warning}</p>
          <p className="text-sm font-medium">{enabled ? T.on : T.off}</p>

          {url && (
            <div className="space-y-2">
              <label htmlFor={`${id}-url`} className="block text-xs font-bold">{T.linkLabel}</label>
              <input id={`${id}-url`} readOnly value={url} onFocus={(e) => e.target.select()} className="w-full text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl px-3 min-h-[44px]" />
              <button type="button" onClick={copy} className={`${btn} bg-indigo-600 text-white`}>{T.copy}</button>
              <p className="text-xs text-slate-600 dark:text-slate-300">{T.howTo}</p>
              <p className="text-xs text-slate-600 dark:text-slate-300">{T.delayNote}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {!enabled && <button type="button" disabled={busy} onClick={make} className={`${btn} bg-indigo-600 text-white`}>{T.turnOn}</button>}
            {enabled && <button type="button" disabled={busy} onClick={renew} className={secondary}>{T.newLink}</button>}
            {enabled && <button type="button" disabled={busy} onClick={turnOff} className={secondary}>{T.turnOff}</button>}
          </div>
        </>
      )}
      <p aria-live="polite" className="text-xs font-medium text-emerald-700 dark:text-emerald-300">{message}</p>
      {error && <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300">{error}</p>}
    </section>
  );
}
