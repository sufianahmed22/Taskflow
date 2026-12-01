import React, { useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock } from 'lucide-react';
import api from '../api/axios';
import { Button, Input } from '../components/ui';
import AuthCard, { Notice } from '../components/common/AuthCard';
import { AUTH_TEXT } from '../content/labels';

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);
  const passRef = useRef(null);
  const againRef = useRef(null);

  const linkProblem = (
    <div className="space-y-4">
      <Notice>{AUTH_TEXT.linkBad}</Notice>
      <Link to="/forgot-password" className="inline-flex items-center min-h-[44px] text-indigo-700 dark:text-indigo-300 font-semibold hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded">
        Get a new link
      </Link>
    </div>
  );

  const submit = async (e) => {
    e.preventDefault();
    setServerError('');
    const next = {};
    if (password.length < 8) next.password = AUTH_TEXT.passwordShort;
    if (again !== password) next.again = AUTH_TEXT.passwordMismatch;
    setErrors(next);
    if (next.password) return passRef.current?.focus();
    if (next.again) return againRef.current?.focus();
    setBusy(true);
    try {
      await api.post('/auth/reset-password', { token, password });
      navigate('/login', { replace: true, state: { notice: AUTH_TEXT.resetDone } });
    } catch (err) {
      setServerError(err.response?.data?.message || err.message || AUTH_TEXT.linkBad);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthCard title={AUTH_TEXT.resetTitle} intro={token ? AUTH_TEXT.resetIntro : undefined}>
      {!token ? (
        linkProblem
      ) : (
        <form className="space-y-4" onSubmit={submit} noValidate>
          {serverError && (
            <div className="space-y-3">
              <Notice>{serverError}</Notice>
              <Link to="/forgot-password" className="inline-flex items-center min-h-[44px] text-indigo-700 dark:text-indigo-300 font-semibold hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded">
                Get a new link
              </Link>
            </div>
          )}
          <Input
            ref={passRef}
            label="New password"
            name="password"
            type="password"
            autoComplete="new-password"
            helperText="At least 8 characters."
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            leftIcon={Lock}
            required
          />
          <Input
            ref={againRef}
            label="Type the new password again"
            name="again"
            type="password"
            autoComplete="new-password"
            value={again}
            onChange={(e) => setAgain(e.target.value)}
            error={errors.again}
            leftIcon={Lock}
            required
          />
          <Button type="submit" variant="primary" size="md" isLoading={busy} className="w-full">
            Save new password
          </Button>
        </form>
      )}
    </AuthCard>
  );
}
