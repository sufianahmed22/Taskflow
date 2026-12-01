import React, { useEffect, useId, useState } from 'react';
import { Sliders } from 'lucide-react';
import api from '../../api/axios';
import { friendlyMessage } from '../../utils/friendlyError';
import { POINTS_TEXT as T } from '../../content/labels';

const whole = (v) => /^\d{1,3}$/.test(String(v)) && Number(v) <= 100;

// Owner-only card: how many points the workspace gives and takes
export default function PointRules({ workspaceId }) {
  const id = useId();
  const [rules, setRules] = useState(null);
  const [form, setForm] = useState({ reviewPoints: '', penaltyPoints: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    api.get(`/workspaces/${workspaceId}/point-rules`)
      .then((res) => {
        if (!alive) return;
        const r = res.data.data.rules;
        setRules(r);
        setForm({ reviewPoints: String(r.reviewPoints), penaltyPoints: String(r.penaltyPoints) });
      })
      .catch((err) => alive && setError(friendlyMessage(err, 'We could not load the rules.')));
    return () => { alive = false; };
  }, [workspaceId]);

  const save = async (e) => {
    e.preventDefault();
    const next = {};
    if (!whole(form.reviewPoints)) next.reviewPoints = T.rangeHelp;
    if (!whole(form.penaltyPoints)) next.penaltyPoints = T.rangeHelp;
    setErrors(next);
    setMessage('');
    if (Object.keys(next).length) return;
    setBusy(true);
    setError('');
    try {
      const res = await api.patch(`/workspaces/${workspaceId}/point-rules`, {
        reviewPoints: Number(form.reviewPoints),
        penaltyPoints: Number(form.penaltyPoints),
        penaltyEnabled: rules.penaltyEnabled,
      });
      setRules(res.data.data.rules);
      setMessage(T.saved);
    } catch (err) {
      setError(friendlyMessage(err, 'We could not save the rules.'));
    } finally {
      setBusy(false);
    }
  };

  const input = 'w-24 text-sm bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl px-3 min-h-[44px] focus:outline-hidden focus:ring-2 focus:ring-indigo-500/40';
  return (
    <section aria-labelledby={`${id}-h`} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 space-y-3">
      <h2 id={`${id}-h`} className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2"><Sliders className="w-5 h-5" aria-hidden="true" /> {T.rulesTitle}</h2>
      <p className="text-sm text-slate-600 dark:text-slate-300">{T.rulesIntro}</p>
      {rules && (
        <form onSubmit={save} noValidate className="space-y-3">
          {[['reviewPoints', T.reviewPoints], ['penaltyPoints', T.penaltyPoints]].map(([k, label]) => (
            <div key={k}>
              <label htmlFor={`${id}-${k}`} className="block text-xs font-bold mb-1.5">{label}</label>
              <input id={`${id}-${k}`} inputMode="numeric" value={form[k]} aria-invalid={Boolean(errors[k])} aria-describedby={errors[k] ? `${id}-${k}-e` : undefined}
                onChange={(e) => setForm({ ...form, [k]: e.target.value })} className={input} />
              {errors[k] && <p id={`${id}-${k}-e`} className="text-xs font-medium text-rose-700 dark:text-rose-300 mt-1">{errors[k]}</p>}
            </div>
          ))}
          <label className="flex items-center gap-2 min-h-[44px] text-xs font-bold cursor-pointer">
            <input type="checkbox" className="w-5 h-5" checked={rules.penaltyEnabled} onChange={(e) => setRules({ ...rules, penaltyEnabled: e.target.checked })} />
            {T.penaltyEnabled}
          </label>
          <p className="text-xs text-slate-600 dark:text-slate-300">{T.preview(whole(form.reviewPoints) ? Number(form.reviewPoints) : '?', whole(form.penaltyPoints) ? Number(form.penaltyPoints) : '?', rules.penaltyEnabled)}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{T.notice}</p>
          <button type="submit" disabled={busy} className="min-h-[44px] px-4 rounded-xl text-xs font-bold bg-indigo-600 text-white focus:outline-hidden focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50">{T.save}</button>
        </form>
      )}
      <p aria-live="polite" className="text-xs font-medium text-emerald-700 dark:text-emerald-300">{message}</p>
      {error && <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300">{error}</p>}
    </section>
  );
}
