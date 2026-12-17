import React from 'react';
import { FileText, CheckCircle2, AlertTriangle, ShieldCheck, HelpCircle } from 'lucide-react';
import SEO from '../components/common/SEO';

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <SEO
        title="Terms of Service | TaskFlow"
        description="Review the terms and conditions for using the TaskFlow platform."
      />
      {/* Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-bold text-blue-700 dark:bg-blue-950/40 dark:border-blue-800 dark:text-blue-300">
          <FileText className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          <span>Legal Agreement</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight dark:text-slate-100">
          Terms of Use
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Last updated: October 2026 • Please review before using TaskFlow
        </p>
      </div>

      {/* Main Terms Sections */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-10 shadow-2xs space-y-8 text-xs sm:text-sm text-slate-600 leading-relaxed dark:bg-slate-900 dark:border-slate-800/80 dark:text-slate-300">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-800 tracking-tight flex items-center gap-2 dark:text-slate-100">
            <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            1. Acceptance of Terms
          </h2>
          <p>
            By creating an account, browsing the website, or using any feature of the TaskFlow project management platform, you agree to comply with and be bound by these Terms of Use. If you do not agree to these terms, please do not use the application.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-800 tracking-tight flex items-center gap-2 dark:text-slate-100">
            <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            2. Account Registration and Security
          </h2>
          <p>
            To access workspace features, you must register for an account using a valid email address and secure password. You are responsible for safeguarding your credentials and for all activities that occur under your authenticated session. You must notify us immediately if you suspect unauthorized access to your account.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-800 tracking-tight flex items-center gap-2 dark:text-slate-100">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            3. Acceptable Use Policy
          </h2>
          <p>
            You agree not to misuse TaskFlow services. Prohibited activities include:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-slate-500 text-xs dark:text-slate-400">
            <li>Attempting to bypass authentication or access workspaces you do not belong to.</li>
            <li>Uploading malicious code, automated bots, or spam into tasks and comments.</li>
            <li>Conducting denial-of-service attempts or overloading the API rate limits.</li>
            <li>Impersonating other workspace members or administrators.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-800 tracking-tight flex items-center gap-2 dark:text-slate-100">
            <HelpCircle className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            4. Free-Tier Availability and Disclaimers
          </h2>
          <p>
            TaskFlow is provided on an <strong>"as-is" and "as-available" basis</strong>. The platform is designed as an open portfolio demonstration running on free cloud tiers (such as Render, Vercel, and MongoDB Atlas). Temporary cold-starts, maintenance windows, or service interruptions may occur in accordance with host provider limits.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-800 tracking-tight dark:text-slate-100">
            5. Intellectual Property and Content Ownership
          </h2>
          <p>
            You retain all rights to the project titles, task descriptions, and team comments you create in TaskFlow. TaskFlow's codebase, UI design, and logos are open-source assets governed by their respective repository licenses.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-800 tracking-tight dark:text-slate-100">
            6. Plans and Payments (Sandbox)
          </h2>
          <p>
            TaskFlow offers a Free plan and two paid plans. Payments are handled by Stripe and currently run in <strong>test mode</strong>: no real money is charged and no real card should ever be entered. Use the example cards shown on the checkout page. Plans can be changed or stopped at any time from Settings, and a stopped plan stays active until the end of the paid period. Going to a smaller plan never deletes your data. <em>These terms about payments need review by a lawyer before real payments are turned on.</em>
          </p>
        </section>
      </div>
    </div>
  );
}
