import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import SEO from '../components/common/SEO';
import TutorialSection from '../components/tutorial/TutorialSection';
import { Search, Sparkles, Building, ShieldCheck, ClipboardCheck, Users, Eye, Printer, ChevronDown } from 'lucide-react';
import {
  GUIDES, JOB_IDS, JOB_LABELS, GLOSSARY, SITE_FAQ, TASK_LIFECYCLE, TIERS, RULES,
} from '../content/guides';
import { searchHelp } from '../utils/guideSearch';
import {
  AnchorHeading, Disclosure, Steps, JobGuide, WordList, BulletList,
} from '../components/help/GuideBlocks';

const JOB_ICONS = { owner: Building, admin: ShieldCheck, supervisor: ClipboardCheck, member: Users, superadmin: Eye };
const JOB_BLURB = {
  owner: 'I set up the team and run the workspace.',
  admin: 'I help the Owner manage people and projects.',
  supervisor: 'I check finished work and help people who are stuck.',
  member: 'I do the work and send it for review.',
  superadmin: 'I only watch the platform.',
};

const SECTIONS = [
  { id: 'what-is', label: 'What is TaskFlow?' },
  { id: 'big-picture', label: 'The big picture' },
  { id: 'getting-started', label: 'Getting started' },
  ...JOB_IDS.map((id) => ({ id: `job-${id}`, label: JOB_LABELS[id], indent: true })),
  { id: 'lifecycle', label: 'Life of a task' },
  { id: 'points', label: 'Points and 24-hour tasks' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'problems', label: 'Asking for help' },
  { id: 'glossary', label: 'Glossary' },
  { id: 'faq', label: 'Questions and answers' },
  { id: 'still-stuck', label: 'Still stuck?' },
];

const Card = ({ children, className = '' }) => (
  <div className={`rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 p-5 sm:p-6 ${className}`}>{children}</div>
);

const H2 = ({ id, children }) => (
  <AnchorHeading id={id} className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight mb-4">{children}</AnchorHeading>
);

// Plain picture of how the pieces fit together, with a text version right below it
const BigPictureDiagram = () => (
  <svg viewBox="0 0 760 120" role="img" aria-labelledby="bp-title bp-desc" className="w-full h-auto text-slate-700 dark:text-slate-200">
    <title id="bp-title">How TaskFlow fits together</title>
    <desc id="bp-desc">A workspace holds projects, a project holds tasks, finished tasks go to review, and approved work earns points.</desc>
    {['Workspace', 'Project', 'Task', 'Waiting for review', 'Approved +15'].map((label, i) => (
      <g key={label} transform={`translate(${i * 152 + 2}, 30)`}>
        <rect width="128" height="56" rx="12" className="fill-indigo-50 dark:fill-indigo-900/30 stroke-indigo-400" strokeWidth="2" />
        <text x="64" y="34" textAnchor="middle" className="fill-current" fontSize="14" fontWeight="700">{label}</text>
        {i < 4 && <path d="M132 28 h16 m-6 -6 l6 6 l-6 6" className="stroke-slate-400" fill="none" strokeWidth="2" strokeLinecap="round" />}
      </g>
    ))}
  </svg>
);

export default function HowToUsePage() {
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [selectedJob, setSelectedJob] = useState(null); // job id, 'looking' or null
  const [openJobs, setOpenJobs] = useState({});
  const [activeSection, setActiveSection] = useState('what-is');
  const [tocOpen, setTocOpen] = useState(false);
  const searchRef = useRef(null);

  const results = useMemo(() => searchHelp(query), [query]);
  const searching = query.trim().length > 1;

  const openJob = (id) => setOpenJobs((prev) => ({ ...prev, [id]: true }));

  const goTo = (sectionId) => {
    if (sectionId.startsWith('job-')) openJob(sectionId.slice(4));
    setQuery('');
    setTocOpen(false);
    // wait for the page to re-render (search results are replaced by the sections) before scrolling
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView?.({ behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        if (window.history?.replaceState) window.history.replaceState(null, '', `#${sectionId}`);
      }
    }, 30);
  };

  const pickJob = (id) => {
    setSelectedJob(id);
    if (id === 'looking') {
      goTo('what-is');
    } else {
      goTo(`job-${id}`);
    }
  };

  // Open the job named in the link (/how-to-use#job-supervisor)
  useEffect(() => {
    const hash = (location.hash || '').replace('#', '');
    if (hash.startsWith('job-')) {
      openJob(hash.slice(4));
      setTimeout(() => document.getElementById(hash)?.scrollIntoView?.(), 50);
    }
  }, [location.hash]);

  // Highlight the section being read in the table of contents
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveSection(visible[0].target.id);
      },
      { rootMargin: '-80px 0px -65% 0px' }
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [searching]);

  const toc = (
    <nav aria-label="On this page">
      <ul className="space-y-0.5 text-sm">
        {SECTIONS.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => goTo(s.id)}
              aria-current={activeSection === s.id ? 'location' : undefined}
              className={`w-full text-left min-h-[44px] lg:min-h-[32px] rounded-lg px-3 py-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${s.indent ? 'pl-6' : ''} ${
                activeSection === s.id
                  ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {s.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <>
      <SEO
        title="How to Use TaskFlow - Simple Step-by-Step Guide for Every Job"
        description="Learn TaskFlow in 10 minutes. Plain step-by-step help for Workspace Owners, Admins, Project Supervisors and Team Members."
      />
      <style>{`@media print { .print-open[hidden] { display: block !important; } header, footer, nav[aria-label="Main"] { display: none !important; } }`}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Hero */}
        <header className="text-center max-w-3xl mx-auto space-y-4 mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-700 text-xs font-bold text-indigo-700 dark:text-indigo-300">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>No technical knowledge needed</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-slate-100 tracking-tight">Learn TaskFlow in 10 minutes</h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Simple steps for every job on your team. Choose the card that describes you, or search for what you want to know.
          </p>
          <div className="flex flex-wrap justify-center gap-3 print:hidden">
            <Link to="/register" className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2">Create Account</Link>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 justify-center min-h-[44px] px-5 rounded-xl border border-slate-300 dark:border-slate-600 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
              <Printer className="w-4 h-4" aria-hidden="true" /> Print this guide
            </button>
          </div>
        </header>

        {/* Try the dashboard with sample data */}
        <TutorialSection className="mb-8 print:hidden" />

        {/* Job picker */}
        <section aria-labelledby="picker-title" className="mb-8 print:hidden">
          <h2 id="picker-title" className="text-center text-lg font-black text-slate-900 dark:text-slate-100 mb-4">Which job describes you?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
            {JOB_IDS.map((id) => {
              const Icon = JOB_ICONS[id];
              const active = selectedJob === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => pickJob(id)}
                  aria-pressed={active}
                  className={`text-left rounded-2xl border p-4 min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors ${
                    active
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-indigo-300 dark:hover:border-indigo-700'
                  }`}
                >
                  <Icon className="w-5 h-5 text-indigo-600 mb-2 dark:text-indigo-400" aria-hidden="true" />
                  <span className="block font-bold text-sm text-slate-900 dark:text-slate-100">{JOB_LABELS[id]}</span>
                  <span className="block text-xs text-slate-600 dark:text-slate-300 mt-1">{JOB_BLURB[id]}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => pickJob('looking')}
              aria-pressed={selectedJob === 'looking'}
              className={`text-left rounded-2xl border p-4 min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                selectedJob === 'looking' ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30' : 'border-dashed border-slate-300 dark:border-slate-600 hover:border-indigo-300 dark:hover:border-indigo-700'
              }`}
            >
              <Search className="w-5 h-5 text-indigo-600 mb-2 dark:text-indigo-400" aria-hidden="true" />
              <span className="block font-bold text-sm text-slate-900 dark:text-slate-100">I am just looking</span>
              <span className="block text-xs text-slate-600 dark:text-slate-300 mt-1">Show me what TaskFlow is.</span>
            </button>
          </div>
        </section>

        {/* Search */}
        <div className="max-w-2xl mx-auto mb-10 print:hidden" role="search">
          <label htmlFor="help-search" className="sr-only">Search the guide</label>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              id="help-search"
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search the guide, for example "invite" or "points"'
              className="w-full min-h-[48px] pl-11 pr-4 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10">
          {/* Table of contents */}
          <aside className="print:hidden mb-6 lg:mb-0">
            <div className="lg:hidden">
              <button
                type="button"
                onClick={() => setTocOpen((o) => !o)}
                aria-expanded={tocOpen}
                className="w-full flex items-center justify-between min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 text-sm font-bold text-slate-800 dark:text-slate-100"
              >
                On this page <ChevronDown className={`w-4 h-4 transition-transform ${tocOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              {tocOpen && <div className="mt-2 rounded-xl border border-slate-200 dark:border-slate-700 p-2 bg-white dark:bg-slate-800">{toc}</div>}
            </div>
            <div className="hidden lg:block sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto">{toc}</div>
          </aside>

          <main className="min-w-0 space-y-14" id="main-guide">
            {searching ? (
              <section aria-live="polite" aria-labelledby="results-title">
                <h2 id="results-title" className="text-xl font-black text-slate-900 dark:text-slate-100 mb-3">
                  {results.length} result{results.length === 1 ? '' : 's'} for "{query.trim()}"
                </h2>
                {results.length === 0 ? (
                  <Card>
                    <p className="font-bold text-slate-900 dark:text-slate-100">Nothing found.</p>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">Try a shorter or simpler word, such as "invite", "points", "review" or "timer". Or clear the box to read the whole guide.</p>
                    <button type="button" onClick={() => setQuery('')} className="mt-3 min-h-[44px] px-4 rounded-xl bg-indigo-600 text-white text-sm font-bold">Clear search</button>
                  </Card>
                ) : (
                  <ul className="space-y-2">
                    {results.map((r, i) => (
                      <li key={`${r.sectionId}-${i}`}>
                        <button type="button" onClick={() => goTo(r.sectionId)} className="w-full text-left rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 p-4 hover:border-indigo-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:border-indigo-700">
                          <span className="text-xs font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">{r.group}</span>
                          <span className="block font-bold text-sm text-slate-900 dark:text-slate-100 mt-0.5">{r.title}</span>
                          <span className="block text-sm text-slate-600 dark:text-slate-300 mt-0.5">{r.snippet}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ) : (
              <>
                <section aria-labelledby="what-is">
                  <H2 id="what-is">What is TaskFlow?</H2>
                  <Card className="space-y-3 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    <p>TaskFlow is a website where a team plans its work, shares it out, tracks it and checks it. You do not install anything. You open it in your browser, on a computer or a phone.</p>
                    <p>Work is arranged like a notice board with four columns: <strong>To Do</strong>, <strong>In Progress</strong>, <strong>Waiting for review</strong> and <strong>Done</strong>. Each piece of work is a card. Moving a card across the board shows how far it has come.</p>
                    <p>When work is finished, someone called the <strong>project supervisor</strong> checks it. Good work earns <strong>points</strong>. Work that needs fixing goes back with a note that says what to change.</p>
                  </Card>
                </section>

                <section aria-labelledby="big-picture">
                  <H2 id="big-picture">The big picture</H2>
                  <Card className="space-y-4">
                    <BigPictureDiagram />
                    <ol className="list-decimal pl-5 text-sm text-slate-700 dark:text-slate-200 space-y-1 marker:font-bold marker:text-indigo-600 dark:marker:text-indigo-400">
                      <li>A <strong>workspace</strong> is your team's space.</li>
                      <li>Inside it, <strong>projects</strong> are the bigger goals.</li>
                      <li>Inside a project, <strong>tasks</strong> are the pieces of work.</li>
                      <li>When a task is finished it goes <strong>Waiting for review</strong> and the project supervisor checks it.</li>
                      <li>If it is approved the people assigned get <strong>15 points</strong>.</li>
                    </ol>
                  </Card>
                </section>

                <section aria-labelledby="getting-started">
                  <H2 id="getting-started">Getting started</H2>
                  <Card className="mb-4 text-sm text-slate-700 dark:text-slate-200 space-y-2">
                    <p className="font-bold text-slate-900 dark:text-slate-100">Choose the right account when you register</p>
                    <BulletList items={[
                      'Workspace Owner: you start a team. You can create 1 workspace and invite people.',
                      'Team Member / User: you join a team that someone else started. You cannot create workspaces or projects.',
                    ]} />
                    <p>Not sure? If somebody is going to invite you, choose Team Member / User.</p>
                  </Card>
                  <Steps steps={GUIDES.everyone.steps} />
                </section>

                <div className="space-y-4">
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">Guides for every job</h2>
                  {JOB_IDS.map((id) => {
                    const g = GUIDES[id];
                    const open = Boolean(openJobs[id]) || selectedJob === id;
                    return (
                      <section key={id} aria-labelledby={`job-${id}`} className="scroll-mt-24">
                        <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60">
                          <AnchorHeading id={`job-${id}`} level={3} className="px-5 pt-4 text-lg font-black text-slate-900 dark:text-slate-100">{g.title}</AnchorHeading>
                          <p className="px-5 text-sm text-slate-600 dark:text-slate-300">{g.summary}</p>
                          <div className="px-5 pb-4 pt-2">
                            <button
                              type="button"
                              aria-expanded={open}
                              onClick={() => setOpenJobs((prev) => ({ ...prev, [id]: !open }))}
                              className="min-h-[44px] px-4 rounded-xl border border-indigo-300 dark:border-indigo-700 text-sm font-bold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 print:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                            >
                              {open ? 'Hide the full guide' : `Show the full guide for ${JOB_LABELS[id]}`}
                            </button>
                          </div>
                          <div hidden={!open} className="print-open px-5 pb-6 border-t border-slate-100 dark:border-slate-700 pt-4">
                            <JobGuide guide={g} headingLevel={4} />
                          </div>
                        </div>
                      </section>
                    );
                  })}
                </div>

                <section aria-labelledby="lifecycle">
                  <H2 id="lifecycle">Life of a task</H2>
                  <Card className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <caption className="sr-only">The stages of a task and who can move it</caption>
                      <thead>
                        <tr className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                          <th scope="col" className="py-2 pr-4">Stage</th><th scope="col" className="py-2 pr-4">What it means</th><th scope="col" className="py-2">Who moves it here</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                        {TASK_LIFECYCLE.map((s) => (
                          <tr key={s.stage} className="align-top text-slate-700 dark:text-slate-200">
                            <th scope="row" className="py-3 pr-4 font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">{s.stage}</th>
                            <td className="py-3 pr-4">{s.meaning}</td>
                            <td className="py-3">{s.who}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </Card>
                </section>

                <section aria-labelledby="points">
                  <H2 id="points">Points and 24-hour tasks</H2>
                  <Card className="space-y-4 text-sm text-slate-700 dark:text-slate-200">
                    <BulletList items={[RULES.startingPoints.text, RULES.approvalPoints.text, RULES.latePenalty.text, 'A normal task (not a 24-hour task) never costs points.']} />
                    <div>
                      <p className="font-bold text-slate-900 dark:text-slate-100 mb-1">Levels</p>
                      <ul className="flex flex-wrap gap-2">
                        {TIERS.map((t) => (
                          <li key={t.name} className="rounded-full border border-slate-300 dark:border-slate-600 px-3 py-1 text-xs font-bold">{t.name} - from {t.from} points</li>
                        ))}
                      </ul>
                    </div>
                  </Card>
                </section>

                <section aria-labelledby="notifications">
                  <H2 id="notifications">Notifications</H2>
                  <Card className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
                    <p>The bell icon tells you what happened. You get a message when:</p>
                    <BulletList items={[
                      'A task is given to you.',
                      'Someone comments on your task.',
                      'The status of your task changes, for example it is approved or sent back.',
                      'Your points change because of a 24-hour task.',
                      'You are added to a workspace.',
                    ]} />
                    <p>Click the bell to read them and "Mark all" to clear them. For alerts outside the website, allow notifications when your browser asks.</p>
                  </Card>
                </section>

                <section aria-labelledby="problems">
                  <H2 id="problems">Asking for help</H2>
                  <Card className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
                    <p>Stuck? Do not wait. Open the task and click <strong>Flag a Problem</strong>. This is what happens next:</p>
                    <ol className="list-decimal pl-5 space-y-1.5 marker:font-bold marker:text-indigo-600 dark:marker:text-indigo-400">
                      <li>You write what blocks you and click "Send Problem to Supervisor".</li>
                      <li>The project supervisor (or an Admin) answers with help.</li>
                      <li>If they cannot solve it, the supervisor escalates it to the Workspace Owner, who gives the final answer.</li>
                      <li>When you can continue, click "Mark as Resolved & Unblock".</li>
                    </ol>
                    <p>You can have one open problem per task.</p>
                  </Card>
                </section>

                <section aria-labelledby="glossary">
                  <H2 id="glossary">Glossary</H2>
                  <Card><WordList items={GLOSSARY} /></Card>
                </section>

                <section aria-labelledby="faq">
                  <H2 id="faq">Questions and answers</H2>
                  <div className="space-y-2">
                    {SITE_FAQ.map((f) => (
                      <Disclosure key={f.q} title={f.q}><p>{f.a}</p></Disclosure>
                    ))}
                  </div>
                </section>

                <section aria-labelledby="still-stuck">
                  <H2 id="still-stuck">Still stuck?</H2>
                  <Card className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                    <p>Ask your workspace Owner or an Admin. They can see everything in the workspace and can fix most problems quickly.</p>
                    <p>After you log in, the <strong>How to use</strong> tab on your Dashboard shows the steps for your own job, with buttons that take you straight to the right page.</p>
                    <p className="print:hidden">
                      <Link to="/about" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">About TaskFlow</Link>
                      {' · '}
                      <Link to="/login" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">Log in</Link>
                    </p>
                  </Card>
                </section>
              </>
            )}
          </main>
        </div>
      </div>
    </>
  );
}
