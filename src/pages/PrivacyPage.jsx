import React from 'react';
import { Shield, Lock, Eye, Database, FileCheck } from 'lucide-react';
import SEO from '../components/common/SEO';
import { SITE_DASH_TEXT } from '../content/labels';

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <SEO
        title="Privacy Policy | TaskFlow"
        description="Learn how TaskFlow protects and handles your workspace data and privacy."
      />
      {/* Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300">
          <Shield className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Privacy & Security</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight dark:text-slate-100">
          Privacy Policy
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Last updated: October 2026 • Effective immediately
        </p>
      </div>

      {/* Main Privacy Sections */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-10 shadow-2xs space-y-8 text-xs sm:text-sm text-slate-600 leading-relaxed dark:bg-slate-900 dark:border-slate-800/80 dark:text-slate-300">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-800 tracking-tight flex items-center gap-2 dark:text-slate-100">
            <Eye className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            1. Information We Collect
          </h2>
          <p>
            When you register an account on TaskFlow, we collect basic credentials including your <strong>name, email address, and encrypted password hash</strong>. When you interact with the platform, we store content you create, including workspace metadata, project boards, task cards, comments, and timestamps.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-800 tracking-tight flex items-center gap-2 dark:text-slate-100">
            <Lock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            2. Cookies and Session Authentication
          </h2>
          <p>
            TaskFlow uses <strong>HTTP-only, SameSite cookies</strong> strictly for authentication session tokens (JSON Web Tokens). Because these cookies are flagged as HTTP-only, they cannot be accessed by client-side JavaScript or third-party scripts, mitigating cross-site scripting (XSS) risks.
          </p>
          <p className="text-slate-500 text-xs dark:text-slate-400">
            We do not use advertising cookies, tracking pixels, or third-party behavioral profiling trackers.
          </p>
          <p className="text-slate-500 text-xs dark:text-slate-400">{SITE_DASH_TEXT.privacyPage}</p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-800 tracking-tight flex items-center gap-2 dark:text-slate-100">
            <Database className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            3. Multi-Tenant Data Isolation
          </h2>
          <p>
            All user data is partitioned within MongoDB using unique workspace and user reference identifiers. Access to workspaces, projects, and tasks is validated by authorization middleware on every incoming request. Users cannot view or query resources belonging to workspaces in which they do not possess an active membership.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-800 tracking-tight flex items-center gap-2 dark:text-slate-100">
            <FileCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            4. User Rights and Data Deletion
          </h2>
          <p>
            You have full control over your data. Workspace owners may delete workspaces at any time, which permanently removes all associated projects, tasks, and activity logs. Members may voluntarily leave workspaces, and users can update their profile information directly via account settings.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-800 tracking-tight dark:text-slate-100">
            5. Contact and Inquiries
          </h2>
          <p>
            For questions or inquiries regarding privacy practices or data handling in TaskFlow, please open an issue on our official project repository or reach out through the project administrator console.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-800 tracking-tight dark:text-slate-100">
            6. Payments and Stripe
          </h2>
          <p>
            Paid plans are processed by Stripe (currently in test mode). Card details are typed into Stripe's own secure form and never reach or get stored on TaskFlow's servers. TaskFlow keeps only the plan, the payment status and Stripe's reference numbers for your workspace. <em>This section needs review by a lawyer before real payments are turned on.</em>
          </p>
        </section>
      </div>
    </div>
  );
}
