import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { GraduationCap, Check } from 'lucide-react';
import api from '../../api/axios';
import { Modal } from '../ui';
import { useAuth } from '../../context/AuthContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useDemo } from '../../context/DemoContext';
import { useTour } from './TourContext';
import { pagesForRole, pageForPath, stepsForPage } from '../../content/tutorials';
import { finishedTutorials, markTutorialFinished } from '../../utils/tutorialProgress';
import { TUTORIAL_TEXT as T } from '../../content/labels';

// The tutorial icon in the header of the real dashboard: pick a page, then a look-only tour runs on that page
export default function TutorialButton() {
  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const { active: inDemo } = useDemo();
  const { startTour, active: touring } = useTour();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [firstProjectId, setFirstProjectId] = useState('');
  const [done, setDone] = useState([]);

  const role = user?.isSuperAdmin ? 'superadmin' : currentWorkspace?.role || 'member';
  const pages = useMemo(() => pagesForRole(role), [role]);
  const here = pageForPath(pathname, role);
  const projectOnScreen = (pathname.match(/^\/projects\/([^/]+)/) || [])[1] || '';

  useEffect(() => {
    if (!open) return;
    setDone(finishedTutorials());
    if (user?.isSuperAdmin || !currentWorkspace?._id || projectOnScreen) return;
    let cancelled = false;
    api.get(`/workspaces/${currentWorkspace._id}/projects`)
      .then((res) => { if (!cancelled) setFirstProjectId(res.data.data.projects?.[0]?._id || ''); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [open, user?.isSuperAdmin, currentWorkspace?._id, projectOnScreen]);

  if (!user || inDemo) return null;

  const projectId = projectOnScreen || firstProjectId;
  const pathOf = (page) => (typeof page.path === 'function' ? page.path({ siteId: projectId }) : page.path);
  const available = (page) => typeof page.path !== 'function' || Boolean(projectId);

  const begin = (page) => {
    setOpen(false);
    const path = pathOf(page);
    if (pathname !== path) navigate(path);
    startTour({
      kind: 'page',
      lock: true,
      pageId: page.id,
      steps: stepsForPage(page, role, { siteId: projectId }),
      onClose: (reason) => { if (reason === 'finished') markTutorialFinished(page.id); },
    });
  };

  return (
    <>
      <button
        type="button"
        data-tour="tutorial"
        onClick={() => setOpen(true)}
        disabled={touring}
        title={T.iconTitle}
        aria-label={T.iconLabel}
        className="min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 flex items-center justify-center p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
      >
        <GraduationCap className="w-5 h-5" />
      </button>
      <Modal isOpen={open} onClose={() => setOpen(false)} title={T.pageChooserTitle} description={T.pageChooserHelp} size="md">
        <ul className="space-y-2" aria-label={T.pageChooserTitle}>
          {pages.map((page) => (
            <li key={page.id}>
              <button
                type="button"
                disabled={!available(page)}
                onClick={() => begin(page)}
                className="w-full text-left flex items-center justify-between gap-3 p-3 min-h-[48px] rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-400 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-60 disabled:hover:bg-transparent"
              >
                <span>
                  <span className="block font-semibold text-slate-900 dark:text-slate-100">{page.label}</span>
                  {!available(page) && <span className="block text-xs text-slate-500 dark:text-slate-400">{T.needProject}</span>}
                </span>
                <span className="flex items-center gap-2 shrink-0">
                  {here?.id === page.id && <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">{T.hereNow}</span>}
                  {done.includes(page.id) && <span className="text-[11px] font-semibold text-emerald-700 inline-flex items-center gap-1 dark:text-emerald-300"><Check className="w-3.5 h-3.5" aria-hidden="true" />{T.seen}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Modal>
    </>
  );
}
