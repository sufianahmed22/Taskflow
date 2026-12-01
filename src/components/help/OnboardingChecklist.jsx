import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Circle, X, Rocket } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { EVENTS, loadChecklist, saveChecklist } from '../../utils/helpFlags';

// Steps. `auto` looks at real data, so a step ticks itself when the person has really done it.
// A step without `auto` (or when `auto` says no) can be ticked by hand.
export const OWNER_STEPS = [
  { id: 'workspace', text: 'Create your workspace', link: '/settings', linkLabel: 'Open Settings', auto: (c) => c.hasWorkspace },
  { id: 'invite', text: 'Invite someone to your team', link: '/settings', linkLabel: 'Invite someone', auto: (c) => c.memberCount > 1 || c.inviteCount > 0 },
  { id: 'project', text: 'Create your first project', link: '/projects', linkLabel: 'Create a project', auto: (c) => c.projectCount > 0 },
  { id: 'task', text: 'Add a task to the project', link: '/tasks', linkLabel: 'Add a task', auto: (c) => c.taskCount > 0 },
  { id: 'assign', text: 'Give the task to a person', link: '/tasks', linkLabel: 'Open the board', auto: () => false },
];

export const MEMBER_STEPS = [
  { id: 'open', text: 'Open a task that was given to you', link: '/tasks', linkLabel: 'Open my tasks', auto: () => false },
  { id: 'timer', text: 'Start the timer when you begin working', link: '/tasks', linkLabel: 'Open the board', auto: (c) => c.myInProgress > 0 || c.myInReview > 0 },
  { id: 'review', text: 'Send your finished work for review', link: '/tasks', linkLabel: 'Open the board', auto: (c) => c.myInReview > 0 },
];

export const stepsForRole = (role) => (String(role || '').toLowerCase() === 'owner' ? OWNER_STEPS : MEMBER_STEPS);

export const buildContext = ({ stats, members, invitations, myTasks, hasWorkspace }) => ({
  hasWorkspace: Boolean(hasWorkspace),
  memberCount: (members || []).length,
  inviteCount: (invitations || []).length,
  projectCount: stats?.projects?.total || 0,
  taskCount: stats?.tasks?.total || 0,
  myInProgress: (myTasks || []).filter((t) => t.status === 'in-progress').length,
  myInReview: (myTasks || []).filter((t) => t.status === 'in-review').length,
});

export default function OnboardingChecklist({ user, role, stats, myTasks }) {
  const { currentWorkspace, members, invitations } = useWorkspace();
  const [state, setState] = useState(() => loadChecklist(user?._id));

  useEffect(() => {
    setState(loadChecklist(user?._id));
  }, [user?._id]);

  // "Show my checklist again" in the help panel
  useEffect(() => {
    const onReopen = () => setState(loadChecklist(user?._id));
    window.addEventListener(EVENTS.reopenChecklist, onReopen);
    return () => window.removeEventListener(EVENTS.reopenChecklist, onReopen);
  }, [user?._id]);

  const steps = stepsForRole(role);
  const ctx = useMemo(
    () => buildContext({ stats, members, invitations, myTasks, hasWorkspace: Boolean(currentWorkspace) }),
    [stats, members, invitations, myTasks, currentWorkspace]
  );

  if (!user || user.isSuperAdmin || state.dismissed) return null;

  const isDone = (s) => Boolean(s.auto?.(ctx)) || Boolean(state.manual[s.id]);
  const doneCount = steps.filter(isDone).length;
  const allDone = doneCount === steps.length;

  const update = (next) => {
    setState(next);
    saveChecklist(user._id, next);
  };
  const toggleManual = (id) => update({ ...state, manual: { ...state.manual, [id]: !state.manual[id] } });
  const dismiss = () => update({ ...state, dismissed: true });

  return (
    <section
      aria-labelledby="onboarding-title"
      data-testid="onboarding-checklist"
      className="rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-800/60 p-5 shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <Rocket className="w-6 h-6 text-indigo-600 shrink-0 mt-0.5 dark:text-indigo-400" aria-hidden="true" />
          <div>
            <h2 id="onboarding-title" className="text-base font-black text-slate-900 dark:text-slate-100">
              {allDone ? 'You did every first step. Well done!' : 'Get started in a few easy steps'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              {doneCount} of {steps.length} done. Steps tick by themselves when you finish them.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Hide the getting started steps"
          className="min-w-[44px] min-h-[44px] -mt-2 -mr-2 flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <ol className="mt-4 space-y-2">
        {steps.map((s) => {
          const done = isDone(s);
          const auto = Boolean(s.auto?.(ctx));
          return (
            <li key={s.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-slate-200 dark:border-slate-700 p-3">
              <button
                type="button"
                role="checkbox"
                aria-checked={done}
                aria-label={`${s.text}${auto ? ' (done)' : ''}`}
                disabled={auto}
                onClick={() => toggleManual(s.id)}
                className="min-w-[44px] min-h-[44px] -m-2 flex items-center justify-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-default"
              >
                {done ? (
                  <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" aria-hidden="true" />
                ) : (
                  <Circle className="w-6 h-6 text-slate-400" aria-hidden="true" />
                )}
              </button>
              <span className={`flex-1 min-w-[180px] text-sm font-semibold ${done ? 'text-slate-500 line-through dark:text-slate-400' : 'text-slate-900 dark:text-slate-100'}`}>{s.text}</span>
              {!done && (
                <Link
                  to={s.link}
                  className="min-h-[44px] inline-flex items-center px-4 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                >
                  {s.linkLabel}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
      <p className="text-xs text-slate-600 dark:text-slate-300 mt-3">
        You can bring this list back any time: press the "?" button at the top and choose "Show the getting started steps".
      </p>
    </section>
  );
}
