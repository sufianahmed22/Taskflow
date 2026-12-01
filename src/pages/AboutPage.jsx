import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui';
import SEO from '../components/common/SEO';
import TutorialSection from '../components/tutorial/TutorialSection';
import api from '../api/axios';
import {
  Layers,
  CheckCircle2,
  Code2,
  ShieldCheck,
  Zap,
  Users,
  Database,
  ArrowRight,
  Sparkles,
  Globe,
  Mail,
  ExternalLink,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '../components/common/BrandIcons';

export default function AboutPage() {
  const [devProfile, setDevProfile] = useState(null);

  useEffect(() => {
    api
      .get('/developer/profile')
      .then((res) => setDevProfile(res.data.data.profile))
      .catch((err) => console.error('Failed to load dev profile', err));
  }, []);
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <SEO
        title="About Us | TaskFlow"
        description="Learn about the mission, architecture, and engineering principles behind TaskFlow."
      />
      {/* Header Banner */}
      <div className="space-y-3 text-center sm:text-left">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-700 dark:bg-indigo-950/40 dark:border-indigo-800 dark:text-indigo-300">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>Our Vision & Architecture</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight dark:text-slate-100">
          About TaskFlow
        </h1>
        <p className="text-sm sm:text-base text-slate-500 max-w-2xl leading-relaxed dark:text-slate-400">
          TaskFlow was engineered from the ground up to demonstrate a complete, production-grade MERN web application with a focus on simplicity, speed, and real-time collaboration.
        </p>
      </div>

      {/* Try the dashboard with sample data */}
      <TutorialSection className="!px-0" />

      {/* Mission & Problem Statement */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-2xs space-y-4 dark:bg-slate-900 dark:border-slate-800/80">
        <h2 className="text-lg font-bold text-slate-800 tracking-tight dark:text-slate-100">
          The Motivation
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed dark:text-slate-300">
          Many modern project management platforms have become bloated, sluggish, and burdened by expensive enterprise pricing tiers. TaskFlow strips away the complexity to deliver what development and product teams care about most: <strong>clear workspaces, fast visual task board management, and rock-solid team permission boundaries.</strong>
        </p>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed dark:text-slate-300">
          Designed with a strict <strong>$0 budget principle</strong>, TaskFlow showcases how to leverage free modern development tools, cloud databases (MongoDB Atlas), and contemporary web frameworks without compromising on security or code quality.
        </p>
      </div>

      {/* Pillars of Engineering */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-800 tracking-tight dark:text-slate-100">
          Core Engineering Principles
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs space-y-2 dark:bg-slate-900 dark:border-slate-800/80">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold dark:bg-indigo-950/40 dark:text-indigo-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Security By Default</h3>
            <p className="text-xs text-slate-500 leading-relaxed dark:text-slate-400">
              Passwords hashed with bcrypt, input schemas validated with Zod, and authentication tokens delivered strictly via HTTP-only SameSite cookies to protect against script injection.
            </p>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs space-y-2 dark:bg-slate-900 dark:border-slate-800/80">
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold dark:bg-purple-950/40 dark:text-purple-400">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Multi-Tenant Boundaries</h3>
            <p className="text-xs text-slate-500 leading-relaxed dark:text-slate-400">
              Every project, task, and activity log is strictly scoped to its parent workspace. Custom middleware ensures zero accidental cross-team data access.
            </p>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs space-y-2 dark:bg-slate-900 dark:border-slate-800/80">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold dark:bg-emerald-950/40 dark:text-emerald-400">
              <Code2 className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Flat Backend Simplicity</h3>
            <p className="text-xs text-slate-500 leading-relaxed dark:text-slate-400">
              A streamlined, flat Express backend layout with no redundant nested folders, standardizing controllers, middleware, models, routes, and utilities.
            </p>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs space-y-2 dark:bg-slate-900 dark:border-slate-800/80">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold dark:bg-blue-950/40 dark:text-blue-400">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Test-Driven Verification</h3>
            <p className="text-xs text-slate-500 leading-relaxed dark:text-slate-400">
              Automated testing suites using Vitest and Supertest prove that authentication, permissions, and health diagnostics remain regression-free.
            </p>
          </div>
        </div>
      </div>

      {/* Technology Specifications */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-2xs space-y-4 dark:bg-slate-900 dark:border-slate-800/80">
        <h2 className="text-lg font-bold text-slate-800 tracking-tight dark:text-slate-100">
          Technology Specifications
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 dark:bg-slate-800/60 dark:border-slate-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 dark:text-emerald-400" />
            <span><strong>Frontend:</strong> React 19, Vite, Tailwind CSS v4</span>
          </div>
          <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 dark:bg-slate-800/60 dark:border-slate-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 dark:text-emerald-400" />
            <span><strong>Backend:</strong> Node.js, Express.js (Flat architecture)</span>
          </div>
          <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 dark:bg-slate-800/60 dark:border-slate-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 dark:text-emerald-400" />
            <span><strong>Database:</strong> MongoDB Atlas Free Tier + Mongoose</span>
          </div>
          <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 dark:bg-slate-800/60 dark:border-slate-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 dark:text-emerald-400" />
            <span><strong>Testing:</strong> Vitest, Supertest, RTL</span>
          </div>
        </div>
      </div>

      {/* Developer Profile Spotlight */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-md shadow-indigo-500/20">
              <Code2 className="w-5 h-5 text-indigo-200" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight text-white">
                The Architect Behind TaskFlow
              </h2>
              <span className="text-[11px] text-indigo-300 font-medium">
                Engineered with modern full-stack standards
              </span>
            </div>
          </div>

          <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 w-fit">
            ● {devProfile?.availability || 'Available for High-Impact Projects'}
          </span>
        </div>

        <div className="space-y-2">
          <h3 className="text-xl font-black text-white">
            {devProfile?.name || 'Sufian'}
          </h3>
          <p className="text-xs sm:text-sm font-bold text-indigo-300">
            {devProfile?.title || 'Full-Stack MERN & AI Systems Architect'}
          </p>
          <p className="text-xs text-indigo-100/90 leading-relaxed max-w-2xl">
            {devProfile?.bio ||
              'Passionate software engineer specialized in building high-performance, real-time web applications, scalable cloud backends, and collaborative enterprise platforms.'}
          </p>
        </div>

        {/* Skills */}
        <div className="space-y-1.5 pt-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300 block">
            Featured Competencies
          </span>
          <div className="flex flex-wrap gap-1.5">
            {(devProfile?.skills || [
              'React 19',
              'Node.js',
              'Express v5',
              'MongoDB Atlas',
              'Socket.IO',
              'Tailwind CSS v4',
              'Vitest',
            ]).map((s, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-xs text-white font-medium"
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* Connect Links */}
        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-white/10 text-xs font-semibold">
          {devProfile?.github && (
            <a
              href={devProfile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all"
            >
              <GithubIcon className="w-3.5 h-3.5" />
              <span>GitHub</span>
              <ExternalLink className="w-2.5 h-2.5 opacity-60" />
            </a>
          )}
          {devProfile?.linkedin && (
            <a
              href={devProfile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all"
            >
              <LinkedinIcon className="w-3.5 h-3.5" />
              <span>LinkedIn</span>
              <ExternalLink className="w-2.5 h-2.5 opacity-60" />
            </a>
          )}
          {devProfile?.portfolio && (
            <a
              href={devProfile.portfolio}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Portfolio</span>
              <ExternalLink className="w-2.5 h-2.5 opacity-60" />
            </a>
          )}
          {devProfile?.email && (
            <a
              href={`mailto:${devProfile.email}`}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{devProfile.email}</span>
            </a>
          )}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="text-center pt-4">
        <Link to="/register">
          <Button variant="primary" size="md" rightIcon={ArrowRight}>
            Try TaskFlow Today
          </Button>
        </Link>
      </div>
    </div>
  );
}
