import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { HelpCircle, X } from 'lucide-react';
import { GUIDES, JOB_LABELS } from '../../content/guides';
import { HowTasks, BulletList } from './GuideBlocks';
import { useMyJobs } from '../../hooks/useMyJobs';
import { primaryJob } from '../../utils/jobs';
import { useAuth } from '../../context/AuthContext';
import { reopenChecklist, replayTour } from '../../utils/helpFlags';

// Which how-to tasks matter most on which page
export const PAGE_TOPICS = {
  '/dashboard': { title: 'the Dashboard', ids: ['mem-tutorial', 'owner-tutorial', 'admin-tutorial', 'sup-tutorial', 'sa-tutorial', 'mem-points', 'mem-pointshistory', 'mem-feedback', 'owner-invite-email'] },
  '/projects': { title: 'Projects', ids: ['owner-create-project', 'owner-supervisor', 'owner-new-task', 'owner-progress', 'admin-new-task', 'admin-progress', 'sup-new-task', 'sup-progress', 'mem-new-task', 'owner-project-team', 'admin-project-team', 'sup-add-people', 'owner-archive', 'owner-delete-project', 'admin-project', 'mem-find'] },
  '/tasks': { title: 'Tasks', ids: ['admin-task', 'mem-find', 'mem-move', 'mem-timer', 'mem-files', 'mem-mention', 'mem-repeat', 'mem-views', 'mem-select', 'mem-waits', 'mem-submit', 'sup-approve', 'sup-reject'] },
  '/leaderboard': { title: 'the Leaderboard', ids: ['mem-leaderboard', 'mem-badges'] },
  '/reports': { title: 'Reports', ids: ['mem-reports', 'mem-pdf', 'mem-timesheet', 'admin-timesheets', 'owner-workload-limit'] },
  '/settings': { title: 'Settings', ids: ['mem-2fa', 'mem-devices', 'mem-pointshistory', 'owner-point-rules', 'owner-workload-limit', 'mem-calendar', 'owner-delete-workspace'] },
  '/members': { title: 'Members', ids: ['owner-invite-email', 'owner-invite-link', 'owner-change-role', 'owner-remove-member', 'admin-invite', 'admin-roles'] },
  '/feedback': { title: 'Send feedback', ids: ['mem-feedback'] },
  '/activity': { title: 'the Activity log', ids: ['admin-activity'] },
  '/admin': { title: 'the SuperAdmin page', ids: ['sa-observe', 'sa-growth', 'sa-feedback'] },
};

export const topicForPath = (pathname) => {
  const key = Object.keys(PAGE_TOPICS).find((k) => pathname === k || pathname.startsWith(`${k}/`));
  return key ? PAGE_TOPICS[key] : { title: 'this page', ids: [] };
};

// Pick the how-to tasks of one job that fit the page; fall back to the first few
export const tasksForPage = (job, pathname) => {
  const guide = GUIDES[job] || GUIDES.member;
  const topic = topicForPath(pathname);
  const matched = guide.tasks.filter((t) => topic.ids.includes(t.id));
  return { topic, tasks: matched.length ? matched : guide.tasks.slice(0, 3), guide };
};

export function HelpPanel({ open, onClose }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { jobs } = useMyJobs({ enabled: open });
  const [job, setJob] = useState(null);
  const closeRef = useRef(null);
  const panelRef = useRef(null);
  const returnFocusRef = useRef(null);

  const activeJob = job && jobs.includes(job) ? job : primaryJob(jobs);
  const { topic, tasks, guide } = tasksForPage(activeJob, pathname);

  useEffect(() => {
    if (!open) return undefined;
    returnFocusRef.current = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && panelRef.current) {
        // keep keyboard focus inside the panel while it is open
        const focusable = panelRef.current.querySelectorAll('a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])');
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      returnFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] print:hidden">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="help-panel-title"
        className="absolute right-0 top-0 h-full w-full max-w-md bg-white dark:bg-slate-900 shadow-2xl border-l border-slate-200 dark:border-slate-700 flex flex-col"
      >
        <div className="flex items-start justify-between gap-3 p-5 border-b border-slate-200 dark:border-slate-700">
          <div>
            <h2 id="help-panel-title" className="text-lg font-black text-slate-900 dark:text-slate-100">Help for {topic.title}</h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">Short steps for your job: {JOB_LABELS[activeJob]}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close help"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {jobs.length > 1 && (
            <div role="group" aria-label="Choose your job" className="flex flex-wrap gap-2">
              {jobs.map((j) => (
                <button
                  key={j}
                  type="button"
                  aria-pressed={activeJob === j}
                  onClick={() => setJob(j)}
                  className={`min-h-[44px] px-3 rounded-full text-xs font-bold border focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    activeJob === j ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {JOB_LABELS[j]}
                </button>
              ))}
            </div>
          )}

          <p className="text-sm text-slate-700 dark:text-slate-200">{guide.summary}</p>

          <div>
            <h3 className="text-sm font-black uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">How to do it</h3>
            <HowTasks tasks={tasks} />
          </div>

          <div>
            <h3 className="text-sm font-black uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">Good to know</h3>
            <BulletList items={guide.rules.slice(0, 3)} />
          </div>
        </div>

        <div className="p-5 border-t border-slate-200 dark:border-slate-700 flex flex-col gap-2 text-sm">
          {user && !user.isSuperAdmin && (
            <>
              <button
                type="button"
                onClick={() => {
                  reopenChecklist(user._id);
                  onClose();
                  navigate('/dashboard');
                }}
                className="min-h-[44px] inline-flex items-center justify-center rounded-xl border border-slate-300 dark:border-slate-600 font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                Show the getting started steps
              </button>
              <button
                type="button"
                onClick={() => {
                  replayTour(user._id);
                  onClose();
                  navigate('/tasks');
                }}
                className="min-h-[44px] inline-flex items-center justify-center rounded-xl border border-slate-300 dark:border-slate-600 font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                Replay the board tour
              </button>
            </>
          )}
          <Link onClick={onClose} to="/dashboard?tab=howto" className="min-h-[44px] inline-flex items-center justify-center rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2">
            Open my full guide on the Dashboard
          </Link>
          <Link onClick={onClose} to={`/how-to-use#job-${activeJob}`} className="min-h-[44px] inline-flex items-center justify-center rounded-xl border border-slate-300 dark:border-slate-600 font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800">
            Read the guide on the website
          </Link>
        </div>
      </aside>
    </div>
  );
}

// The "?" button for the page header. Owns the open/closed state of the panel.
export default function HelpButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Help: how to use this page"
        title="Help"
        className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        <HelpCircle className="w-5 h-5" aria-hidden="true" />
      </button>
      <HelpPanel open={open} onClose={() => setOpen(false)} />
    </>
  );
}
