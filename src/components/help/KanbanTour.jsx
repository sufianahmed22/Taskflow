import React, { useCallback, useEffect, useRef, useState } from 'react';
import { EVENTS, hasSeenTour, markTourSeen } from '../../utils/helpFlags';

// 4 short steps. `target` is the value of a data-tour="..." attribute on the page.
export const TOUR_STEPS = [
  {
    id: 'columns',
    target: 'board',
    title: 'These are the columns',
    text: 'Every column is a stage: To Do, In Progress, Waiting for review and Done. A task moves from left to right as the work moves forward.',
  },
  {
    id: 'drag',
    target: 'first-card',
    title: 'Drag a card to move it',
    text: 'Press and hold a card, then drag it into another column. You can also open the card and change its status there.',
  },
  {
    id: 'open',
    target: 'first-card',
    title: 'Click a card to open it',
    text: 'Opening a card shows the details, the timer, the comments and the button to send your work for review.',
  },
  {
    id: 'bell',
    target: 'bell',
    title: 'The bell tells you what is new',
    text: 'When someone gives you a task, answers you, or checks your work, a number shows on the bell. Click it to read the news.',
  },
];

// The first matching element that is actually on screen
const visible = (el) => el.getClientRects().length > 0;
const findTarget = (name) => {
  const all = name === 'first-card' ? document.querySelectorAll('[data-task-card]') : document.querySelectorAll(`[data-tour="${name}"]`);
  return [...all].find(visible) || all[0] || null;
};

// A skippable tour. It starts once for each person, and can be replayed from the help panel.
// Written in-house: no extra package.
export default function KanbanTour({ userId, enabled = true }) {
  const [active, setActive] = useState(false);
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState(null);
  const nextRef = useRef(null);
  const returnFocusRef = useRef(null);

  const step = TOUR_STEPS[index];

  const finish = useCallback(() => {
    markTourSeen(userId);
    setActive(false);
    setIndex(0);
    returnFocusRef.current?.focus?.();
  }, [userId]);

  const start = useCallback(() => {
    returnFocusRef.current = document.activeElement;
    setIndex(0);
    setActive(true);
  }, []);

  // first visit
  useEffect(() => {
    if (!enabled || !userId || active) return undefined;
    if (hasSeenTour(userId)) return undefined;
    const timer = setTimeout(start, 600);
    return () => clearTimeout(timer);
  }, [enabled, userId, active, start]);

  // "Replay tour" button
  useEffect(() => {
    const onReplay = () => {
      if (enabled) start();
    };
    window.addEventListener(EVENTS.replayTour, onReplay);
    return () => window.removeEventListener(EVENTS.replayTour, onReplay);
  }, [enabled, start]);

  // find and follow the highlighted part of the page
  useEffect(() => {
    if (!active) return undefined;
    const update = () => {
      const el = findTarget(step.target);
      if (!el) {
        setRect(null);
        return;
      }
      el.scrollIntoView?.({ block: 'center', behavior: 'auto' });
      const r = el.getBoundingClientRect();
      setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [active, step.target]);

  useEffect(() => {
    if (active) nextRef.current?.focus();
  }, [active, index]);

  useEffect(() => {
    if (!active) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') finish();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [active, finish]);

  if (!active) return null;

  const last = index === TOUR_STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-[95] pointer-events-none" data-testid="kanban-tour">
      {rect && (
        <div
          aria-hidden="true"
          className="absolute rounded-xl ring-4 ring-indigo-500 shadow-[0_0_0_9999px_rgba(15,23,42,0.45)] transition-all"
          style={{ top: rect.top - 6, left: rect.left - 6, width: rect.width + 12, height: rect.height + 12 }}
        />
      )}
      {!rect && <div aria-hidden="true" className="absolute inset-0 bg-slate-900/45" />}

      <div
        role="dialog"
        aria-modal="false"
        aria-labelledby="tour-title"
        aria-describedby="tour-text"
        className="pointer-events-auto fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-5"
      >
        <p className="text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
          Step {index + 1} of {TOUR_STEPS.length}
        </p>
        <h2 id="tour-title" className="text-base font-black text-slate-900 dark:text-slate-100 mt-1">{step.title}</h2>
        <p id="tour-text" className="text-sm text-slate-700 dark:text-slate-200 mt-1">{step.text}</p>
        {!rect && step.target !== 'board' && (
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-2">
            There is nothing to point at yet. Once you have a task, it will show up here.
          </p>
        )}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={finish}
            className="min-h-[44px] px-3 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Skip the tour
          </button>
          <div className="flex gap-2">
            {index > 0 && (
              <button
                type="button"
                onClick={() => setIndex((i) => i - 1)}
                className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 text-sm font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                Back
              </button>
            )}
            <button
              ref={nextRef}
              type="button"
              onClick={() => (last ? finish() : setIndex((i) => i + 1))}
              className="min-h-[44px] px-4 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
            >
              {last ? 'Finish' : 'Next'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
