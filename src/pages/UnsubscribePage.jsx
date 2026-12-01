import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { Button } from '../components/ui';
import AuthCard, { Notice } from '../components/common/AuthCard';
import { EMAIL_GROUP_LABELS } from '../content/labels';

// Opened from the "stop these emails" link in an email. A click on the link alone changes nothing:
// the person has to press the button (so mail scanners cannot switch things off by accident).
export default function UnsubscribePage() {
  const [params] = useSearchParams();
  const u = params.get('u') || '';
  const c = params.get('c') || '';
  const sig = params.get('sig') || '';
  const group = EMAIL_GROUP_LABELS[c] || (c === 'weekly' ? { title: 'The weekly summary' } : undefined);
  const [state, setState] = useState('ask');
  const [message, setMessage] = useState('');

  const stop = async () => {
    setState('working');
    try {
      await api.post('/email/unsubscribe', { u, c, sig });
      setState('done');
    } catch (err) {
      setMessage(err.response?.data?.message || 'This link does not work. Open Settings > Emails inside TaskFlow instead.');
      setState('bad');
    }
  };

  return (
    <AuthCard title="Stop these emails?">
      {!group || !u || !sig ? (
        <Notice>This link does not work. Open Settings &gt; Emails inside TaskFlow instead.</Notice>
      ) : state === 'done' ? (
        <Notice kind="ok">Done. You will not get "{group.title}" emails any more. You can change this any time in Settings &gt; Emails.</Notice>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-slate-700 dark:text-slate-200">
            Press the button to stop emails about <strong>{group.title}</strong>. You will still see them inside TaskFlow (the bell).
          </p>
          {state === 'bad' && <Notice>{message}</Notice>}
          <Button type="button" variant="primary" size="md" isLoading={state === 'working'} onClick={stop} className="w-full">
            Stop these emails
          </Button>
        </div>
      )}
      <p className="text-center text-sm">
        <Link to="/login" className="inline-flex items-center min-h-[44px] text-indigo-700 dark:text-indigo-300 font-semibold hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded">
          Go to TaskFlow
        </Link>
      </p>
    </AuthCard>
  );
}
