import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { buildFocus } from '../../utils/todayFocus';
import { DASH_TEXT as T, statusLabel } from '../../content/labels';

const buttonClass = 'inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-indigo-600 text-white text-base font-bold hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2';

// The first thing on the dashboard: one plain sentence, one big button, and the few tasks that matter most
export default function TodayPanel({ name, greeting, tasks, stats, isLead, now }) {
  const focus = useMemo(() => buildFocus({ tasks, stats, isLead, now }), [tasks, stats, isLead, now]);
  const calm = focus.late === 0 && focus.dueToday === 0 && focus.waiting === 0;

  return (
    <section aria-labelledby="today-title" data-tour="today" className={`rounded-3xl border p-5 sm:p-6 space-y-4 ${calm ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900' : 'bg-amber-50/70 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900'}`}>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">{greeting}{name ? `, ${name}.` : '.'}</p>
        <h2 id="today-title" className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">{focus.sentence}</h2>
      </div>

      <Link to={focus.primary.to} className={buttonClass}>
        {focus.primary.label}
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </Link>

      <div>
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-2">{T.nowTitle}</h3>
        {focus.items.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-300">{T.nowEmpty}</p>
        ) : (
          <ul className="space-y-2">
            {focus.items.map(({ task, text, late }) => (
              <li key={task._id}>
                <Link
                  to={`/tasks?taskId=${task._id}`}
                  className="flex items-center justify-between gap-3 min-h-[52px] px-4 py-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:border-indigo-700"
                >
                  <span className="min-w-0">
                    <span className="block font-bold text-sm text-slate-900 dark:text-slate-100 truncate">{task.title}</span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400 truncate">
                      {task.projectId?.name ? `${task.projectId.name} · ` : ''}{statusLabel(task.status)}
                    </span>
                  </span>
                  {text && (
                    <span className={`shrink-0 text-xs font-bold px-2.5 py-1 rounded-full ${late ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'}`}>{text}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
