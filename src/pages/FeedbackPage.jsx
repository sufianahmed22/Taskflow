import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FeedbackForm from '../components/feedback/FeedbackForm';
import SEO from '../components/common/SEO';
import { FEEDBACK_TEXT as T } from '../content/labels';

export default function FeedbackPage() {
  const { user } = useAuth();
  const { state } = useLocation();
  const fromPath = typeof state?.from === 'string' && state.from.startsWith('/') ? state.from : '';
  return (
    <div className="space-y-5">
      <SEO title="Send feedback | TaskFlow" description="Tell the TaskFlow team an idea or a problem." />
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">{T.title}</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{T.intro}</p>
      </div>
      {user?.isSuperAdmin ? (
        <p className="text-sm">{T.superAdminNote} <Link to="/admin" className="font-bold text-indigo-600 underline dark:text-indigo-400">{T.superAdminLink}</Link></p>
      ) : (
        <FeedbackForm fromPath={fromPath} />
      )}
    </div>
  );
}
