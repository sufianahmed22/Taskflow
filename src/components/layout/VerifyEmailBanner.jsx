import React, { useState } from 'react';
import { MailWarning } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { friendlyMessage } from '../../utils/friendlyError';
import { AUTH_TEXT } from '../../content/labels';

// Shown to signed-in people whose email is not confirmed yet. It never blocks the app.
export default function VerifyEmailBanner() {
  const { user } = useAuth();
  const [state, setState] = useState({ kind: '', text: '' });
  const [busy, setBusy] = useState(false);

  if (!user || user.isSuperAdmin || user.emailVerified !== false) return null;

  const resend = async () => {
    setBusy(true);
    setState({ kind: '', text: '' });
    try {
      const res = await api.post('/auth/resend-verification');
      setState({ kind: 'ok', text: res.data.message || AUTH_TEXT.bannerSent });
    } catch (err) {
      setState({ kind: 'error', text: friendlyMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900 px-4 sm:px-8 py-2.5 text-sm text-amber-900 dark:text-amber-100 flex flex-wrap items-center gap-x-3 gap-y-1">
      <MailWarning className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span className="flex-1 min-w-[12rem]">
        {AUTH_TEXT.bannerText.replace('{email}', user.email)}
      </span>
      <button
        type="button"
        onClick={resend}
        disabled={busy}
        className="min-h-[44px] px-4 rounded-xl border border-amber-400 dark:border-amber-700 font-bold hover:bg-amber-100 dark:hover:bg-amber-900/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 disabled:opacity-60"
      >
        Send it again
      </button>
      <span role={state.kind === 'error' ? 'alert' : 'status'} aria-live="polite" className="w-full text-xs min-h-[1rem]">
        {state.text}
      </span>
    </div>
  );
}
