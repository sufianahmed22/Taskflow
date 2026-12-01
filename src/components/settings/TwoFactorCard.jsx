import React, { useCallback, useEffect, useId, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import api from '../../api/axios';
import { friendlyMessage } from '../../utils/friendlyError';
import { SECURITY_TEXT as T } from '../../content/labels';

const btn = 'min-h-[44px] px-4 rounded-xl text-xs font-bold focus:outline-hidden focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50';
const primary = `${btn} bg-indigo-600 text-white`;
const secondary = `${btn} bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100`;
const input = 'w-full max-w-xs min-h-[44px] px-3 text-sm rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/40';

function RecoveryCodes({ codes, onDone }) {
  const [note, setNote] = useState('');
  const text = codes.join('\n');
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setNote(T.copied); } catch { setNote('Copying did not work. Select the codes and copy them yourself.'); }
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([`TaskFlow recovery codes\n${text}\n`], { type: 'text/plain' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'taskflow-recovery-codes.txt'; a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-bold">{T.recoveryTitle}</h3>
      <p className="text-xs text-slate-600 dark:text-slate-300">{T.recoveryHelp}</p>
      <ul className="grid grid-cols-2 gap-2 max-w-xs font-mono text-sm" aria-label={T.recoveryTitle}>{codes.map((c) => <li key={c}>{c}</li>)}</ul>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={secondary} onClick={copy}>{T.copyCodes}</button>
        <button type="button" className={secondary} onClick={download}>{T.downloadCodes}</button>
        <button type="button" className={primary} onClick={onDone}>{T.savedThem}</button>
      </div>
      <p aria-live="polite" className="text-xs text-emerald-700 dark:text-emerald-300">{note}</p>
    </div>
  );
}

// Settings > "Two-step sign-in"
export default function TwoFactorCard() {
  const id = useId();
  const [state, setState] = useState(null); // { enabled, recoveryCodesLeft, available }
  const [setup, setSetup] = useState(null);  // { secret, otpauthUrl }
  const [codes, setCodes] = useState(null);
  const [mode, setMode] = useState('');       // '' | 'off' | 'new'
  const [form, setForm] = useState({ code: '', password: '' });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get('/auth/2fa');
      setState(res.data.data);
    } catch (err) {
      setError(friendlyMessage(err, 'We could not load this.'));
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const run = async (fn) => {
    setBusy(true); setError(''); setMessage('');
    try { await fn(); } catch (err) { setError(friendlyMessage(err, 'Something went wrong. Please try again.')); } finally { setBusy(false); }
  };

  const start = () => run(async () => {
    const res = await api.post('/auth/2fa/setup');
    setSetup(res.data.data);
    setForm({ code: '', password: '' });
  });
  const confirm = (e) => { e.preventDefault(); run(async () => {
    const res = await api.post('/auth/2fa/enable', { code: form.code });
    setCodes(res.data.data.recoveryCodes);
    setSetup(null);
    await load();
  }); };
  const turnOff = (e) => { e.preventDefault(); run(async () => {
    await api.post('/auth/2fa/disable', { code: form.code, password: form.password || undefined });
    setMode(''); setMessage(T.nowOff);
    await load();
  }); };
  const makeNew = (e) => { e.preventDefault(); run(async () => {
    const res = await api.post('/auth/2fa/recovery-codes', { code: form.code });
    setMode(''); setCodes(res.data.data.recoveryCodes);
    await load();
  }); };

  return (
    <section aria-labelledby={`${id}-h`} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 space-y-4">
      <h2 id={`${id}-h`} className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2"><ShieldCheck className="w-5 h-5" aria-hidden="true" /> {T.twoTitle}</h2>
      <p className="text-sm text-slate-600 dark:text-slate-300">{T.twoIntro}</p>

      {state && !state.available && !state.enabled && <p className="text-sm font-medium">{T.notAvailable}</p>}

      {codes ? (
        <RecoveryCodes codes={codes} onDone={() => setCodes(null)} />
      ) : setup ? (
        <form onSubmit={confirm} noValidate className="space-y-3">
          <p className="text-sm">{T.step1}</p>
          <div role="img" aria-label={T.qrLabel} className="inline-block bg-white p-3 rounded-xl border border-slate-200 dark:bg-slate-900 dark:border-slate-800"><QRCodeSVG value={setup.otpauthUrl} size={160} /></div>
          <p className="text-xs font-bold">{T.keyLabel}</p>
          <p className="font-mono text-sm break-all select-all">{setup.secret}</p>
          <p className="text-sm">{T.step2}</p>
          <label htmlFor={`${id}-c`} className="block text-xs font-bold">{T.codeLabel}</label>
          <input id={`${id}-c`} inputMode="numeric" autoComplete="one-time-code" maxLength={7} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} aria-describedby={error ? `${id}-e` : undefined} aria-invalid={Boolean(error)} className={input} />
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={busy} className={primary}>{T.confirm}</button>
            <button type="button" className={secondary} onClick={() => { setSetup(null); setError(''); }}>{T.cancel}</button>
          </div>
        </form>
      ) : state && (
        <div className="space-y-3">
          <p className="text-sm font-semibold">{state.enabled ? T.statusOn : T.statusOff}</p>
          {state.enabled && <p className="text-xs">{T.codesLeft(state.recoveryCodesLeft)}</p>}
          {!state.enabled && state.available && <button type="button" onClick={start} disabled={busy} className={primary}>{T.turnOn}</button>}
          {state.enabled && !mode && (
            <div className="flex flex-wrap gap-2">
              <button type="button" className={secondary} onClick={() => { setMode('new'); setForm({ code: '', password: '' }); setError(''); }}>{T.newCodes}</button>
              <button type="button" className={secondary} onClick={() => { setMode('off'); setForm({ code: '', password: '' }); setError(''); }}>{T.turnOff}</button>
            </div>
          )}
          {state.enabled && mode && (
            <form onSubmit={mode === 'off' ? turnOff : makeNew} noValidate className="space-y-3">
              <p className="text-xs text-slate-600 dark:text-slate-300">{mode === 'off' ? T.turnOffHelp : T.newCodesNote}</p>
              {mode === 'off' && (
                <div>
                  <label htmlFor={`${id}-p`} className="block text-xs font-bold mb-1">{T.password}</label>
                  <input id={`${id}-p`} type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={input} />
                </div>
              )}
              <div>
                <label htmlFor={`${id}-c2`} className="block text-xs font-bold mb-1">{T.codeOrRecovery}</label>
                <input id={`${id}-c2`} autoComplete="one-time-code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} aria-describedby={error ? `${id}-e` : undefined} aria-invalid={Boolean(error)} className={input} />
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="submit" disabled={busy} className={primary}>{mode === 'off' ? T.doTurnOff : T.newCodes}</button>
                <button type="button" className={secondary} onClick={() => { setMode(''); setError(''); }}>{T.cancel}</button>
              </div>
            </form>
          )}
        </div>
      )}
      <p aria-live="polite" className="text-xs font-medium text-emerald-700 dark:text-emerald-300">{message}</p>
      {error && <p id={`${id}-e`} role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300">{error}</p>}
    </section>
  );
}
