import PricingSection from '../components/billing/PricingSection';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button, Badge, Avatar } from '../components/ui';
import SEO from '../components/common/SEO';
import TutorialSection from '../components/tutorial/TutorialSection';
import api from '../api/axios';
import {
  Layers,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  FolderKanban,
  CheckSquare,
  ShieldCheck,
  Activity,
  Users,
  Zap,
  Lock,
  ChevronRight,
  Database,
  Cpu,
  Layout,
  BarChart3,
  Clock,
  Star,
  UserCheck,
  Play,
  RotateCcw,
  Code2,
  Globe,
  Mail,
  ExternalLink,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '../components/common/BrandIcons';

export default function HomePage() {
  const { user } = useAuth();
  const [devProfile, setDevProfile] = useState(null);

  useEffect(() => {
    api
      .get('/developer/profile')
      .then((res) => setDevProfile(res.data.data.profile))
      .catch((err) => console.error('Failed to load dev profile', err));
  }, []);

  // Interactive Live Demo State
  const initialDemoTasks = [
    { id: 1, title: 'Draft marketing copy for v2 release', col: 'todo', priority: 'medium', is24h: false },
    { id: 2, title: 'Build live timer & time tracking engine', col: 'in-progress', priority: 'urgent', is24h: true, timer: '24m' },
    { id: 3, title: 'Supervisor deliverable inspection & review', col: 'in-review', priority: 'high', is24h: false, review: true },
    { id: 4, title: 'Single SuperAdmin god-mode database hook', col: 'done', priority: 'low', is24h: false, points: '+15' },
  ];

  const [demoTasks, setDemoTasks] = useState(initialDemoTasks);

  const cycleStatus = (id) => {
    const order = ['todo', 'in-progress', 'in-review', 'done'];
    setDemoTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const currentIdx = order.indexOf(t.col);
        const nextCol = order[(currentIdx + 1) % order.length];
        return { ...t, col: nextCol };
      })
    );
  };

  const resetDemo = () => setDemoTasks(initialDemoTasks);

  const features = [
    {
      icon: Users,
      title: 'Multi-Tenant Workspaces & Quotas',
      description:
        'Enforces 1 workspace per user with up to 2 active projects and unlimited team members for focused delivery.',
      color: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400',
    },
    {
      icon: Clock,
      title: 'Native Time Tracking',
      description:
        'Track live working duration on deliverables with start/stop timers, logging intervals directly to tasks.',
      color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400',
    },
    {
      icon: Zap,
      title: '24-Hour Tasks & Gamification',
      description:
        'Automated 1-day deadlines that award points (+15) on approval and penalize overdue tasks (-10 pts).',
      color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400',
    },
    {
      icon: UserCheck,
      title: 'Designated Supervisor Review',
      description:
        'Each project has a designated supervisor who inspects submissions, approves them or rejects with feedback notes.',
      color: 'bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400',
    },
    {
      icon: CheckSquare,
      title: 'Drag-and-Drop Task Board',
      description:
        'Visually prioritize and reorder tasks across To Do, In Progress, Waiting for review, and Done swimlanes using @dnd-kit.',
      color: 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400',
    },
    {
      icon: ShieldCheck,
      title: 'Single SuperAdmin God-Mode',
      description:
        'Exactly one platform administrator with complete centralized visibility over all projects, tasks, and users.',
      color: 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400',
    },
  ];

  return (
    <div className="space-y-24 pb-20">
      <SEO
        title="TaskFlow | Collaborative Project Management"
        description="Modern project management platform with multi-tenant workspaces, 24-hour daily tasks, and live timer."
      />
      {/* Hero Section */}
      <section className="relative pt-12 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        {/* Glow backdrop */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-gradient-to-tr from-indigo-500/15 via-purple-500/10 to-amber-500/10 blur-[130px] rounded-full pointer-events-none -z-10" />

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-200/80 text-xs font-bold text-indigo-700 mb-6 shadow-2xs dark:bg-indigo-950/40 dark:text-indigo-300">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>Next-Gen MERN Collaborative Workflows</span>
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-slate-900 tracking-tight max-w-5xl mx-auto leading-[1.08] dark:text-slate-100">
          Organize projects, track time, and reward velocity with{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-600">
            zero friction.
          </span>
        </h1>

        <p className="mt-6 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed dark:text-slate-300">
          TaskFlow unites multi-tenant workspaces, 24-hour tasks with gamified point balances, native time tracking, designated supervisor approvals, and a drag-and-drop visual task workflow board.
        </p>

        {/* Feature Highlights Pills */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
          <span className="px-3 py-1 rounded-full bg-slate-100 border border-slate-200 dark:bg-slate-800 dark:border-slate-800">
            👑 Single SuperAdmin
          </span>
          <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800">
            ⚡ 24h Daily Tasks
          </span>
          <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800">
            ⏱️ Built-in Timer
          </span>
          <span className="px-3 py-1 rounded-full bg-purple-50 text-purple-800 border border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800">
            👔 Supervisor Approvals
          </span>
        </div>

        {/* CTA Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {user ? (
            <Link to="/dashboard">
              <Button variant="primary" size="lg" rightIcon={ArrowRight} className="shadow-lg shadow-indigo-200">
                Go to Your Dashboard
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/register">
                <Button variant="primary" size="lg" rightIcon={ArrowRight} className="shadow-lg shadow-indigo-200">
                  Get Started Free
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="outline" size="lg">
                  Sign In to TaskFlow
                </Button>
              </Link>
              <Link to="/how-to-use">
                <Button variant="ghost" size="lg">
                  How does it work?
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Interactive Live Product Preview Card */}
        <div className="mt-14 max-w-5xl mx-auto rounded-3xl p-2 sm:p-3 bg-gradient-to-b from-slate-200/80 via-indigo-100/40 to-slate-200/60 border border-slate-200/90 shadow-2xl dark:via-indigo-950/40 dark:border-slate-800/90">
          <div className="bg-white rounded-2xl p-4 sm:p-6 text-left space-y-4 shadow-sm dark:bg-slate-900">
            {/* Window bar */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-400" />
                <div className="w-3 h-3 rounded-full bg-amber-400" />
                <div className="w-3 h-3 rounded-full bg-emerald-400" />
                <span className="text-xs font-bold text-slate-600 ml-2 dark:text-slate-300">
                  Interactive Task Board Demo — Click cards to advance status
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={resetDemo}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-indigo-600 px-2 py-0.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors dark:text-slate-400 dark:hover:text-indigo-400 dark:border-slate-800 dark:hover:bg-slate-800/60"
                  title="Reset demo cards"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
                <Badge variant="active" size="sm" dot>
                  Live Interactive
                </Badge>
              </div>
            </div>

            {/* Task board columns preview with Interactive Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
              {[
                { key: 'todo', title: 'To Do', color: 'border-slate-300 dark:border-slate-700' },
                { key: 'in-progress', title: 'In Progress', color: 'border-indigo-400' },
                { key: 'in-review', title: 'Waiting for review', color: 'border-amber-400' },
                { key: 'done', title: 'Done', color: 'border-emerald-400' },
              ].map((col) => {
                const columnTasks = demoTasks.filter((t) => t.col === col.key);
                return (
                  <div
                    key={col.key}
                    className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-3 space-y-2.5 min-h-[180px] flex flex-col dark:bg-slate-800/60 dark:border-slate-800/80"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-slate-700 pb-1 border-b border-slate-200/60 dark:text-slate-300 dark:border-slate-800/60">
                      <span>{col.title}</span>
                      <span className="text-[10px] bg-slate-200/80 px-2 py-0.5 rounded-full text-slate-600 dark:bg-slate-700/80 dark:text-slate-300">
                        {columnTasks.length}
                      </span>
                    </div>

                    <div className="space-y-2 flex-1">
                      {columnTasks.map((t) => (
                        <div
                          key={t.id}
                          onClick={() => cycleStatus(t.id)}
                          className="group bg-white border border-slate-200/80 rounded-xl p-3 shadow-2xs hover:shadow-md hover:border-indigo-300 transition-all cursor-pointer space-y-2 select-none dark:bg-slate-900 dark:border-slate-800/80 dark:hover:border-indigo-700"
                          title="Click to cycle card status"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded dark:text-indigo-400 dark:bg-indigo-950/40">
                              {t.priority}
                            </span>
                            {t.is24h && (
                              <span className="text-[10px] font-black text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded flex items-center gap-0.5 dark:text-amber-300 dark:bg-amber-950/40 dark:border-amber-800">
                                <Zap className="w-2.5 h-2.5" />
                                24h
                              </span>
                            )}
                            {t.timer && (
                              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded flex items-center gap-0.5 dark:text-emerald-300 dark:bg-emerald-950/40 dark:border-emerald-800">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                {t.timer}
                              </span>
                            )}
                            {t.review && (
                              <span className="text-[10px] font-bold text-purple-700 bg-purple-50 border border-purple-200 px-1.5 py-0.5 rounded dark:text-purple-300 dark:bg-purple-950/40 dark:border-purple-800">
                                Review
                              </span>
                            )}
                            {t.points && (
                              <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded flex items-center gap-0.5 dark:text-emerald-300 dark:bg-emerald-950/40 dark:border-emerald-800">
                                <Star className="w-2.5 h-2.5 fill-emerald-600" />
                                {t.points}
                              </span>
                            )}
                          </div>

                          <p className="text-xs font-bold text-slate-800 leading-snug group-hover:text-indigo-600 transition-colors dark:text-slate-100 dark:group-hover:text-indigo-400">
                            {t.title}
                          </p>

                          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
                            <span>Click to move &rarr;</span>
                            <span className="text-indigo-500 font-semibold group-hover:underline">
                              Next
                            </span>
                          </div>
                        </div>
                      ))}

                      {columnTasks.length === 0 && (
                        <div className="h-full flex items-center justify-center py-6 text-[11px] text-slate-400 border border-dashed border-slate-200 rounded-xl dark:border-slate-800">
                          Dropzone
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-2 dark:text-indigo-400">
            Engineered for Modern Teams
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight dark:text-slate-100">
            Comprehensive project delivery ecosystem
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-2 dark:text-slate-400">
            Everything your team needs to stay aligned, track time, enforce quotas, and reward high velocity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((item, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-2xs hover:shadow-md hover:-translate-y-1 transition-all space-y-3 dark:bg-slate-900 dark:border-slate-800/80"
            >
              <div className={`w-11 h-11 rounded-2xl ${item.color} flex items-center justify-center font-bold`}>
                <item.icon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-800 tracking-tight dark:text-slate-100">
                {item.title}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed dark:text-slate-400">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Tech Stack Spotlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-3xl p-8 sm:p-12 text-white shadow-xl">
          <div className="max-w-3xl space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 bg-white/10 px-3 py-1 rounded-full">
              Full-Stack Architecture
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Powered by the modern MERN ecosystem
            </h2>
            <p className="text-indigo-200 text-xs sm:text-sm leading-relaxed">
              TaskFlow demonstrates production-ready JavaScript engineering: React 19 + Vite on the frontend, Tailwind CSS v4 design tokens, and a clean, flat Node.js + Express backend connected to MongoDB Atlas.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-8 border-t border-white/10 text-xs">
            <div className="space-y-1">
              <p className="font-bold text-white text-sm">MongoDB</p>
              <p className="text-indigo-200/80">Atlas Free Tier + Mongoose</p>
            </div>
            <div className="space-y-1">
              <p className="font-bold text-white text-sm">Express.js</p>
              <p className="text-indigo-200/80">Zero-src flat API architecture</p>
            </div>
            <div className="space-y-1">
              <p className="font-bold text-white text-sm">React 19 & Vite</p>
              <p className="text-indigo-200/80">TanStack Query + React Router</p>
            </div>
            <div className="space-y-1">
              <p className="font-bold text-white text-sm">Tailwind CSS v4</p>
              <p className="text-indigo-200/80">CSS-first modern styling</p>
            </div>
          </div>
        </div>
      </section>

      {/* Developer Spotlight Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-slate-200/90 rounded-3xl p-8 sm:p-10 shadow-md relative overflow-hidden dark:bg-slate-900 dark:border-slate-800/90">
          <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 relative z-10">
            <div className="space-y-4 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-700 dark:bg-indigo-950/40 dark:border-indigo-800 dark:text-indigo-300">
                <Code2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>Architect & Lead Engineer</span>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight dark:text-slate-100">
                    {devProfile?.name || 'Sufian'}
                  </h2>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800">
                    ● {devProfile?.availability || 'Available for Hire'}
                  </span>
                </div>
                <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                  {devProfile?.title || 'Full-Stack MERN & AI Systems Architect'}
                </p>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed dark:text-slate-300">
                {devProfile?.bio ||
                  'Passionate software engineer specialized in building high-performance, real-time web applications, scalable cloud backends, and collaborative enterprise platforms.'}
              </p>

              {/* Skills Tags */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(devProfile?.skills || [
                  'React 19',
                  'Node.js',
                  'Express v5',
                  'MongoDB Atlas',
                  'Socket.IO',
                  'Tailwind CSS v4',
                  'Vitest',
                ]).map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-bold text-slate-700 dark:bg-slate-800/60 dark:border-slate-800/80 dark:text-slate-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Links & Connect Card */}
            <div className="w-full lg:w-72 bg-slate-50/80 border border-slate-200/80 rounded-2xl p-5 space-y-3 shrink-0 shadow-2xs dark:bg-slate-800/60 dark:border-slate-800/80">
              <p className="text-xs font-bold text-slate-800 uppercase tracking-wider dark:text-slate-100">
                Connect with Developer
              </p>
              <div className="space-y-2 text-xs font-semibold">
                {devProfile?.github && (
                  <a
                    href={devProfile.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-indigo-600 transition-all group dark:bg-slate-900 dark:border-slate-800 dark:hover:border-slate-700 dark:text-slate-300 dark:hover:text-indigo-400"
                  >
                    <div className="flex items-center gap-2">
                      <GithubIcon className="w-4 h-4 text-slate-600 group-hover:text-indigo-600 dark:text-slate-300 dark:group-hover:text-indigo-400" />
                      <span>GitHub</span>
                    </div>
                    <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                  </a>
                )}

                {devProfile?.linkedin && (
                  <a
                    href={devProfile.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-indigo-600 transition-all group dark:bg-slate-900 dark:border-slate-800 dark:hover:border-slate-700 dark:text-slate-300 dark:hover:text-indigo-400"
                  >
                    <div className="flex items-center gap-2">
                      <LinkedinIcon className="w-4 h-4 text-slate-600 group-hover:text-indigo-600 dark:text-slate-300 dark:group-hover:text-indigo-400" />
                      <span>LinkedIn</span>
                    </div>
                    <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                  </a>
                )}

                {devProfile?.portfolio && (
                  <a
                    href={devProfile.portfolio}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-indigo-600 transition-all group dark:bg-slate-900 dark:border-slate-800 dark:hover:border-slate-700 dark:text-slate-300 dark:hover:text-indigo-400"
                  >
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-slate-600 group-hover:text-indigo-600 dark:text-slate-300 dark:group-hover:text-indigo-400" />
                      <span>Portfolio</span>
                    </div>
                    <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                  </a>
                )}

                {devProfile?.email && (
                  <a
                    href={`mailto:${devProfile.email}`}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-indigo-600 transition-all group dark:bg-slate-900 dark:border-slate-800 dark:hover:border-slate-700 dark:text-slate-300 dark:hover:text-indigo-400"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Mail className="w-4 h-4 text-slate-600 group-hover:text-indigo-600 shrink-0 dark:text-slate-300 dark:group-hover:text-indigo-400" />
                      <span className="truncate">{devProfile.email}</span>
                    </div>
                    <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-indigo-600 shrink-0 dark:group-hover:text-indigo-400" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Try the dashboard with sample data */}
      <TutorialSection />

      {/* Plans (sandbox: no real money) */}
      <PricingSection />

      {/* Final Call to Action */}
      <section className="max-w-5xl mx-auto px-4 text-center space-y-6">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight dark:text-slate-100">
          Ready to experience TaskFlow?
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto dark:text-slate-400">
          Create an account in seconds or sign in with pre-seeded demo credentials to explore the platform.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link to="/register">
            <Button variant="primary" size="md" rightIcon={ArrowRight}>
              Create Free Account
            </Button>
          </Link>
          <Link to="/about">
            <Button variant="outline" size="md">
              Read Our Story
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
