import React, { useState } from 'react';
import { PlayCircle } from 'lucide-react';
import RoleChooser from './RoleChooser';
import useStartDemoTutorial from './useStartDemoTutorial';
import { TUTORIAL_TEXT as T } from '../../content/labels';

// "Try the dashboard" block shown on the Home, About and How to use pages
export default function TutorialSection({ className = '' }) {
  const [open, setOpen] = useState(false);
  const startDemo = useStartDemoTutorial();
  return (
    <section aria-labelledby="tutorial-title" data-testid="tutorial-section" className={`max-w-5xl mx-auto px-4 sm:px-6 ${className}`}>
      <div className="rounded-3xl border border-indigo-200 dark:border-indigo-900/60 bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-950/40 dark:to-slate-900 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-5">
        <div className="flex-1 space-y-2">
          <h2 id="tutorial-title" className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-100">{T.sectionTitle}</h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">{T.sectionText}</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
        >
          <PlayCircle className="w-5 h-5" aria-hidden="true" />
          {T.button}
        </button>
      </div>
      <RoleChooser isOpen={open} onClose={() => setOpen(false)} onPick={(role) => { setOpen(false); startDemo(role); }} />
    </section>
  );
}
