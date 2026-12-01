import React, { useId, useRef, useState } from 'react';
import AuthCard, { Notice } from './AuthCard';
import { SECURITY_TEXT as T } from '../../content/labels';

// Second step of a login: the 6-digit code, or a recovery code
export default function TwoStepLogin({ ticket, verify, onDone, onCancel }) {
  const id = useId();
  const ref = useRef(null);
  const [recovery, setRecovery] = useState(false);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [dead, setDead] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const clean = code.trim();
    if (!clean) {
      setError(recovery ? 'Please type a recovery code.' : 'Please type the 6-digit code.');
      ref.current?.focus();
      return;
    }
    setBusy(true);
    setError('');
    const res = await verify(ticket, clean);
    setBusy(false);
    if (res.success) return onDone(res.user);
    setError(res.message);
    if (res.status === 429 || (res.status === 401 && /expired/i.test(res.message))) setDead(true);
    ref.current?.focus();
    return undefined;
  };

  return (
    <AuthCard title={T.loginTitle} intro={T.loginIntro} seoTitle="Two-step sign-in">
      {error && <Notice>{error}</Notice>}
      {dead ? (
        <button type="button" onClick={onCancel} className="w-full min-h-[44px] rounded-xl bg-indigo-600 text-white text-sm font-bold focus:outline-hidden focus-visible:ring-2 focus-visible:ring-indigo-500">{T.backToLogin}</button>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <div>
            <label htmlFor={`${id}-code`} className="block text-sm font-bold mb-1.5">{recovery ? T.recoveryLabel : T.codeLabel}</label>
            <input
              id={`${id}-code`} ref={ref} autoFocus value={code} onChange={(e) => setCode(e.target.value)}
              inputMode={recovery ? 'text' : 'numeric'} autoComplete="one-time-code" maxLength={recovery ? 11 : 7}
              aria-invalid={Boolean(error)} aria-describedby={`${id}-hint`}
              className="w-full min-h-[44px] px-4 text-lg tracking-widest rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/40"
            />
            <p id={`${id}-hint`} className="text-xs text-slate-600 dark:text-slate-300 mt-1">{recovery ? T.recoveryHint : T.loginIntro}</p>
          </div>
          <button type="submit" disabled={busy} className="w-full min-h-[44px] rounded-xl bg-indigo-600 text-white text-sm font-bold focus:outline-hidden focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50">{T.loginButton}</button>
          <div className="flex flex-col gap-1">
            <button type="button" onClick={() => { setRecovery((v) => !v); setCode(''); setError(''); }} className="min-h-[44px] text-sm font-semibold text-indigo-700 dark:text-indigo-300 underline">{recovery ? T.useApp : T.useRecovery}</button>
            <button type="button" onClick={onCancel} className="min-h-[44px] text-sm text-slate-600 dark:text-slate-300 underline">{T.backToLogin}</button>
          </div>
        </form>
      )}
    </AuthCard>
  );
}
