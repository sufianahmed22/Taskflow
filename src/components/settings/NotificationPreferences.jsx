import React, { useEffect, useState } from 'react';
import { Mail } from 'lucide-react';
import api from '../../api/axios';
import { EMAIL_GROUP_LABELS, EMAIL_MODE_LABELS } from '../../content/labels';

const GROUPS = Object.keys(EMAIL_GROUP_LABELS);

// "Emails" card for the Settings page. In-app notifications are always on; this only picks how email works.
export default function NotificationPreferences() {
  const [prefs, setPrefs] = useState(null);
  const [emailAvailable, setEmailAvailable] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState('');
  const [message, setMessage] = useState({ kind: '', text: '' });

  useEffect(() => {
    let alive = true;
    api
      .get('/users/me/notification-preferences')
      .then((res) => {
        if (!alive) return;
        setPrefs(res.data.data.preferences);
        setEmailAvailable(Boolean(res.data.data.emailAvailable));
      })
      .catch((err) => alive && setLoadError(err.message || 'We could not load your email choices. Please refresh the page.'));
    return () => {
      alive = false;
    };
  }, []);

  const choose = async (group, mode) => {
    if (!prefs || prefs[group] === mode || saving) return;
    const before = prefs;
    setPrefs({ ...prefs, [group]: mode });
    setSaving(group);
    setMessage({ kind: '', text: '' });
    try {
      const res = await api.patch('/users/me/notification-preferences', { [group]: mode });
      setPrefs(res.data.data.preferences);
      setMessage({ kind: 'ok', text: 'Saved.' });
    } catch (err) {
      setPrefs(before);
      setMessage({ kind: 'error', text: err.message || 'We could not save that. Please try again.' });
    } finally {
      setSaving('');
    }
  };

  return (
    <section
      aria-labelledby="email-prefs-title"
      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-2xs"
    >
      <div className="flex items-start gap-3">
        <Mail className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5 dark:text-indigo-400" aria-hidden="true" />
        <div className="flex-1 min-w-0">
          <h2 id="email-prefs-title" className="text-sm font-black text-slate-900 dark:text-slate-100">Emails</h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
            You will always see news inside TaskFlow (the bell). Here you choose how we also tell you by email.
          </p>
          {!emailAvailable && (
            <p className="mt-2 text-xs rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800 px-3 py-2">
              Email is not turned on for this site yet, so no emails are sent right now. Your choices are saved for when it is.
            </p>
          )}
          {loadError && (
            <p role="alert" className="mt-3 text-xs text-rose-700 dark:text-rose-300">{loadError}</p>
          )}
          {prefs && (
            <div className="mt-3 space-y-4">
              {GROUPS.map((group) => {
                const info = EMAIL_GROUP_LABELS[group];
                const hintId = `email-hint-${group}`;
                return (
                  <div key={group}>
                    <p id={`email-label-${group}`} className="text-sm font-bold text-slate-800 dark:text-slate-100">{info.title}</p>
                    <p id={hintId} className="text-xs text-slate-600 dark:text-slate-300">{info.hint}</p>
                    <div
                      role="radiogroup"
                      aria-labelledby={`email-label-${group}`}
                      aria-describedby={hintId}
                      className="flex flex-wrap gap-2 mt-2"
                    >
                      {Object.entries(EMAIL_MODE_LABELS).map(([mode, label]) => (
                        <button
                          key={mode}
                          type="button"
                          role="radio"
                          aria-checked={prefs[group] === mode}
                          disabled={Boolean(saving)}
                          onClick={() => choose(group, mode)}
                          className={`min-h-[44px] px-4 rounded-xl border text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:opacity-60 ${
                            prefs[group] === mode
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <p
            role={message.kind === 'error' ? 'alert' : 'status'}
            aria-live="polite"
            className={`mt-3 text-xs min-h-[1rem] ${message.kind === 'error' ? 'text-rose-700 dark:text-rose-300' : 'text-emerald-700 dark:text-emerald-300'}`}
          >
            {message.text}
          </p>
        </div>
      </div>
    </section>
  );
}
