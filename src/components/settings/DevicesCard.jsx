import React, { useCallback, useEffect, useId, useState } from 'react';
import { MonitorSmartphone } from 'lucide-react';
import api from '../../api/axios';
import { useConfirm } from '../ui/ConfirmDialog';
import { friendlyMessage } from '../../utils/friendlyError';
import { SECURITY_TEXT as T } from '../../content/labels';

const btn = 'min-h-[44px] px-4 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50';

// Settings > "Your devices": where I am signed in, with sign-out
export default function DevicesCard() {
  const id = useId();
  const confirm = useConfirm();
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get('/auth/sessions');
      setList(res.data.data.sessions);
    } catch (err) {
      setError(friendlyMessage(err, 'We could not load your devices.'));
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const act = async (fn, done) => {
    setBusy(true); setError(''); setMessage('');
    try { const out = await fn(); setMessage(typeof done === 'function' ? done(out) : done); await load(); } catch (err) { setError(friendlyMessage(err, 'Something went wrong. Please try again.')); } finally { setBusy(false); }
  };

  const signOut = async (s) => {
    if (!(await confirm({ title: `Sign out ${s.deviceLabel}?`, message: 'That device will have to log in again.', confirmLabel: T.signOut, danger: true }))) return;
    act(async () => {
      const res = await api.delete(`/auth/sessions/${s.id}`);
      if (res.data.data.wasCurrent) window.location.assign('/login');
    }, T.signedOut);
  };
  const signOutOthers = async () => {
    if (!(await confirm({ title: T.signOutOthers, message: 'Every other device will have to log in again.', confirmLabel: T.signOut, danger: true }))) return;
    act(async () => (await api.post('/auth/sessions/revoke-others')).data.data.count, (n) => T.signedOutOthers(n));
  };

  return (
    <section aria-labelledby={`${id}-h`} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 space-y-3">
      <h2 id={`${id}-h`} className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2"><MonitorSmartphone className="w-5 h-5" aria-hidden="true" /> {T.devicesTitle}</h2>
      <p className="text-sm text-slate-600 dark:text-slate-300">{T.devicesIntro}</p>
      {list && list.length === 0 && <p className="text-sm">{T.noDevices}</p>}
      {list && list.length > 0 && (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {list.map((s) => (
            <li key={s.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm">
                <p className="font-bold">{s.deviceLabel} {s.current && <span className="ml-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">({T.thisDevice})</span>}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">{T.lastUsed}: {new Date(s.lastSeenAt).toLocaleString()}{s.ipHint ? ` · ${s.ipHint}` : ''}</p>
              </div>
              {!s.current && <button type="button" disabled={busy} onClick={() => signOut(s)} className={btn} aria-label={`${T.signOut}: ${s.deviceLabel}`}>{T.signOut}</button>}
            </li>
          ))}
        </ul>
      )}
      {list && list.length > 1 && <button type="button" disabled={busy} onClick={signOutOthers} className={btn}>{T.signOutOthers}</button>}
      <p aria-live="polite" className="text-xs font-medium text-emerald-700 dark:text-emerald-300">{message}</p>
      {error && <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300">{error}</p>}
    </section>
  );
}
