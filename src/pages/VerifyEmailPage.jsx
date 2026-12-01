import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import AuthCard, { Notice } from '../components/common/AuthCard';
import { AUTH_TEXT } from '../content/labels';

export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const { user, checkAuth } = useAuth();
  const [state, setState] = useState(token ? 'working' : 'bad');
  const [message, setMessage] = useState('');
  const started = useRef(false);

  useEffect(() => {
    if (!token || started.current) return; // the link works once, so only try once
    started.current = true;
    api
      .post('/auth/verify-email', { token })
      .then(() => {
        setState('ok');
        if (user) checkAuth();
      })
      .catch((err) => {
        setState('bad');
        setMessage(err.response?.data?.message || '');
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <AuthCard title={AUTH_TEXT.verifyTitle}>
      {state === 'working' && <p role="status" className="text-sm text-slate-600 dark:text-slate-300">Checking your link...</p>}
      {state === 'ok' && <Notice kind="ok">{AUTH_TEXT.verifyDone}</Notice>}
      {state === 'bad' && <Notice>{message || AUTH_TEXT.linkBad}</Notice>}
      <p className="text-center text-sm">
        <Link
          to={user ? '/dashboard' : '/login'}
          className="inline-flex items-center min-h-[44px] text-indigo-700 dark:text-indigo-300 font-semibold hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded"
        >
          {user ? 'Go to my dashboard' : 'Go to sign in'}
        </Link>
      </p>
      {state === 'bad' && user && !user.emailVerified && (
        <p className="text-xs text-slate-600 dark:text-slate-300 text-center">{AUTH_TEXT.verifyBadHelp}</p>
      )}
    </AuthCard>
  );
}
