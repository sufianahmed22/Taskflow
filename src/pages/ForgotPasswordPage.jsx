import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import api from '../api/axios';
import { Button, Input } from '../components/ui';
import AuthCard, { Notice } from '../components/common/AuthCard';
import { friendlyMessage } from '../utils/friendlyError';
import { AUTH_TEXT } from '../content/labels';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [serverError, setServerError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const emailRef = useRef(null);

  const submit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!/\S+@\S+\.\S+/.test(email.trim())) {
      setFieldError(AUTH_TEXT.emailInvalid);
      emailRef.current?.focus();
      return;
    }
    setFieldError('');
    setBusy(true);
    try {
      await api.post('/auth/forgot-password', { email: email.trim() });
      setSent(true);
    } catch (err) {
      setServerError(friendlyMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthCard title={AUTH_TEXT.forgotTitle} intro={AUTH_TEXT.forgotIntro}>
      {sent ? (
        <div className="space-y-4">
          <Notice kind="ok">{AUTH_TEXT.forgotSent}</Notice>
          <p className="text-sm text-slate-600 dark:text-slate-300">{AUTH_TEXT.forgotSentHelp}</p>
        </div>
      ) : (
        <form className="space-y-4" onSubmit={submit} noValidate>
          {serverError && <Notice>{serverError}</Notice>}
          <Input
            ref={emailRef}
            label="Your email address"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setFieldError('');
            }}
            error={fieldError}
            leftIcon={Mail}
            required
          />
          <Button type="submit" variant="primary" size="md" isLoading={busy} className="w-full">
            Send me the link
          </Button>
        </form>
      )}
      <p className="text-center text-sm">
        <Link to="/login" className="inline-flex items-center min-h-[44px] text-indigo-700 dark:text-indigo-300 font-semibold hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded">
          Back to sign in
        </Link>
      </p>
    </AuthCard>
  );
}
