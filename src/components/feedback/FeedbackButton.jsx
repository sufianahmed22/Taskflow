import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MessageSquarePlus } from 'lucide-react';
import { FEEDBACK_TEXT as T } from '../../content/labels';

// Menu item that opens the feedback page. It remembers the page the person was on, so they can
// choose to send that page address along with the note.
export default function FeedbackButton({ className = '', onNavigate }) {
  const { pathname } = useLocation();
  const active = pathname === '/feedback';
  return (
    <Link
      to="/feedback"
      state={{ from: active ? '' : pathname }}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={`flex items-center gap-3 px-3 py-2 min-h-[44px] w-full rounded-xl text-sm font-medium focus-visible:ring-2 focus-visible:ring-indigo-500 ${active ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'} ${className}`}
    >
      <MessageSquarePlus className="w-4 h-4 text-slate-400" aria-hidden="true" /> {T.button}
    </Link>
  );
}
