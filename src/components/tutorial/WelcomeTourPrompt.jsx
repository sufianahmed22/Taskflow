import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Modal } from '../ui';
import { useAuth } from '../../context/AuthContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useDemo } from '../../context/DemoContext';
import { useTour } from './TourContext';
import { pageById, stepsForPage } from '../../content/tutorials';
import { markTutorialFinished, welcomeAnswered, markWelcomeAnswered } from '../../utils/tutorialProgress';
import { TUTORIAL_TEXT as T } from '../../content/labels';

// Shown once per person, the first time they reach their dashboard: offers the look-only Dashboard tutorial.
// Either answer is remembered, so it never comes back on its own (the Tutorials button is always there).
export default function WelcomeTourPrompt() {
  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const { active: inDemo } = useDemo();
  const { startTour, active: touring } = useTour();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const role = user?.isSuperAdmin ? 'superadmin' : currentWorkspace?.role;
  const page = pageById('dashboard');
  const eligible = Boolean(user?._id && role && page?.roles.includes(role) && pathname === '/dashboard' && !inDemo && !touring);

  useEffect(() => {
    if (eligible && !welcomeAnswered(user._id)) setOpen(true);
  }, [eligible, user?._id]);

  if (!user?._id) return null;

  const later = () => { markWelcomeAnswered(user._id); setOpen(false); };
  const start = () => {
    markWelcomeAnswered(user._id);
    setOpen(false);
    if (pathname !== page.path) navigate(page.path);
    startTour({
      kind: 'page',
      lock: true,
      pageId: page.id,
      steps: stepsForPage(page, role, {}),
      onClose: (reason) => { if (reason === 'finished') markTutorialFinished(page.id); },
    });
  };

  return (
    <Modal isOpen={open && eligible} onClose={later} title={T.welcomeTitle} description={T.welcomeText} size="sm">
      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
        <button type="button" onClick={later} className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800">{T.welcomeLater}</button>
        <button type="button" onClick={start} data-autofocus className="min-h-[44px] px-4 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700">{T.welcomeStart}</button>
      </div>
    </Modal>
  );
}
