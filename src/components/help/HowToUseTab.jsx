import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lightbulb, ExternalLink, Search } from 'lucide-react';
import { GUIDES, JOB_LABELS } from '../../content/guides';
import { Disclosure, Steps, HowTasks, CanCannot, BulletList, Problems, WordList } from './GuideBlocks';
import { loadProgress, saveProgress, percentDone } from '../../utils/helpProgress';
import { nextBestAction } from '../../utils/nextAction';
import { primaryJob } from '../../utils/jobs';

const Strip = ({ items }) => (
  <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3" aria-label="Your current numbers">
    {items.map((i) => (
      <div key={i.label} className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 p-4">
        <dt className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">{i.label}</dt>
        <dd className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-1">{i.value}</dd>
        <dd className="text-xs text-slate-600 dark:text-slate-300 mt-1">{i.hint}</dd>
      </div>
    ))}
  </dl>
);

// The Dashboard "How to use" tab: the guide for the person's own job(s), with real numbers.
export default function HowToUseTab({ user, jobs, stats }) {
  const available = jobs && jobs.length ? jobs : ['member'];
  const [job, setJob] = useState(primaryJob(available));
  const [problemQuery, setProblemQuery] = useState('');
  const [openTask, setOpenTask] = useState(null);

  // keep the selection valid when the person's jobs change (for example after switching workspace)
  useEffect(() => {
    if (!available.includes(job)) setJob(primaryJob(available));
  }, [available.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps

  const guide = GUIDES[job] || GUIDES.member;
  const [done, setDone] = useState(() => loadProgress(user?._id, job, guide.steps.length));
  useEffect(() => {
    setDone(loadProgress(user?._id, job, guide.steps.length));
  }, [user?._id, job, guide.steps.length]);

  const toggle = (i) => {
    setDone((prev) => {
      const next = prev.map((v, idx) => (idx === i ? !v : v));
      saveProgress(user?._id, job, next);
      return next;
    });
  };

  const percent = percentDone(done);
  const action = nextBestAction({ job, stats });
  const t = stats?.tasks || {};
  const points = user?.points ?? 100;

  const numbers = useMemo(() => {
    if (job === 'superadmin') {
      return [
        { label: 'Projects', value: stats?.projects?.total ?? 0, hint: 'In the workspace you are looking at.' },
        { label: 'Tasks', value: t.total ?? 0, hint: 'All tasks in that workspace.' },
      ];
    }
    return [
      { label: 'My open tasks', value: t.assignedToMe ?? 0, hint: 'Tasks assigned to you that are not done.' },
      { label: 'Waiting for review', value: t.inReview ?? 0, hint: 'In this workspace: finished work that a supervisor has not checked yet.' },
      { label: 'Overdue', value: t.overdue ?? 0, hint: 'In this workspace: tasks that passed their due date and are not done.' },
      { label: 'My points', value: points, hint: '+15 when your work is approved, -10 for a late 24-hour task.' },
    ];
  }, [job, stats, points]); // eslint-disable-line react-hooks/exhaustive-deps

  const filteredProblems = guide.problems.filter((p) => {
    const q = problemQuery.trim().toLowerCase();
    return !q || `${p.q} ${p.a}`.toLowerCase().includes(q);
  });

  const wide = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(min-width: 1024px)').matches : true;
  const sections = [
    { id: 'tasks', title: 'Everyday tasks, step by step', body: <HowTasks tasks={guide.tasks} openId={openTask} onOpenChange={setOpenTask} /> },
    { id: 'can', title: 'What you can and cannot do', body: <CanCannot can={guide.can} cannot={guide.cannot} /> },
    { id: 'rules', title: 'Rules and limits', body: <BulletList items={guide.rules} /> },
    { id: 'routine', title: 'Your daily routine', body: <BulletList items={guide.routine} /> },
    {
      id: 'problems',
      title: 'Common problems and fixes',
      body: (
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <label htmlFor="problem-filter" className="sr-only">Search common problems</label>
            <input
              id="problem-filter"
              type="search"
              value={problemQuery}
              onChange={(e) => setProblemQuery(e.target.value)}
              placeholder="Type a word, for example: invite"
              className="w-full min-h-[44px] pl-9 pr-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          {filteredProblems.length ? <Problems items={filteredProblems} /> : (
            <p className="text-sm text-slate-600 dark:text-slate-300">No problem matches that word. Try a shorter word, or read the full guide.</p>
          )}
        </div>
      ),
    },
    { id: 'words', title: 'Words you will see', body: <WordList items={guide.words} /> },
  ];

  return (
    <div className="space-y-6" data-testid="howto-tab">
      <div>
        <h2 className="text-lg font-black text-slate-900 dark:text-slate-100">How to use TaskFlow</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          {available.length > 1
            ? `You have more than one job here: ${available.map((j) => JOB_LABELS[j]).join(' and ')}. Choose one to see its steps.`
            : `Here are the steps for your job: ${JOB_LABELS[available[0]]}.`}
        </p>
        {available.length > 1 && (
          <div role="group" aria-label="Choose your job" className="flex flex-wrap gap-2 mt-3">
            {available.map((j) => (
              <button
                key={j}
                type="button"
                aria-pressed={job === j}
                onClick={() => setJob(j)}
                className={`min-h-[44px] px-4 rounded-full text-sm font-bold border focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  job === j ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'
                }`}
              >
                {JOB_LABELS[j]}
              </button>
            ))}
          </div>
        )}
      </div>

      <section aria-labelledby="next-action" className="rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-900/20 p-5 flex gap-3">
        <Lightbulb className="w-6 h-6 text-indigo-600 shrink-0 dark:text-indigo-400" aria-hidden="true" />
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">Your next best action</p>
          <h3 id="next-action" className="font-black text-slate-900 dark:text-slate-100">{action.title}</h3>
          <p className="text-sm text-slate-700 dark:text-slate-200">{action.text}</p>
          <Link to={action.link} className="inline-flex items-center min-h-[44px] px-4 mt-1 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2">
            {action.label}
          </Link>
        </div>
      </section>

      <Strip items={numbers} />

      <section aria-labelledby="first-steps">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <h3 id="first-steps" className="text-base font-black text-slate-900 dark:text-slate-100">Your first steps</h3>
          <div className="flex items-center gap-3 min-w-[200px]">
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              aria-label="Steps you marked as done"
              className="flex-1 h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden"
            >
              <div className="h-full bg-green-500 transition-all" style={{ width: `${percent}%` }} />
            </div>
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap">{percent}% done</span>
          </div>
        </div>
        <Steps steps={guide.steps} doneMap={done} onToggle={toggle} />
      </section>

      <div className="space-y-2">
        {sections.map((s, i) => (
          <Disclosure key={`${job}-${s.id}`} title={s.title} defaultOpen={wide || i === 0}>
            {s.body}
          </Disclosure>
        ))}
      </div>

      <p className="text-sm text-slate-600 dark:text-slate-300">
        <Link to={`/how-to-use#job-${job}`} className="inline-flex items-center gap-1 min-h-[44px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
          Read the full guide on the website <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </p>
    </div>
  );
}
