import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { TUTORIAL_TEXT as T } from '../../content/labels';

const PAD = 6;
const CARD_W = 360;

// Find the part of the page a step talks about. "text:New Project" = first button or link with that text,
// "h:Point rules" = the first heading with that text, anything else is a CSS selector.
// A part that is missing or has no size counts as "not on screen".
export const findTarget = (spec) => {
  if (!spec) return null;
  let el = null;
  try {
    if (spec.startsWith('text:')) {
      const want = spec.slice(5).trim().toLowerCase();
      el = Array.from(document.querySelectorAll('main button, main a, header button, aside a, aside button')).find(
        (e) => (e.textContent || '').trim().toLowerCase().includes(want) || (e.getAttribute('aria-label') || '').toLowerCase().includes(want)
      );
    } else if (spec.startsWith('h:')) {
      const want = spec.slice(2).trim().toLowerCase();
      el = Array.from(document.querySelectorAll('main h1, main h2, main h3')).find((e) => (e.textContent || '').trim().toLowerCase().includes(want));
    } else {
      el = document.querySelector(spec);
    }
  } catch {
    el = null;
  }
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return r.width === 0 || r.height === 0 ? null : el;
};

const prefersReducedMotion = () => {
  try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
};

export default function TourOverlay({ steps, kind, onClose, onCta }) {
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState(null);
  const [cardH, setCardH] = useState(220);
  const [vw, setVw] = useState(() => window.innerWidth);
  const [vh, setVh] = useState(() => window.innerHeight);
  const cardRef = useRef(null);
  const returnFocus = useRef(typeof document !== 'undefined' ? document.activeElement : null);
  const titleId = useId();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const step = steps[index];
  const last = index === steps.length - 1;
  const reduced = prefersReducedMotion();

  // The guided tour of the sample company moves between pages
  useEffect(() => {
    if (kind === 'demo' && step.route && pathname !== step.route) navigate(step.route);
  }, [kind, step.route, pathname, navigate]);

  // Keep the highlight on the right part while the page loads, scrolls or changes size
  useEffect(() => {
    let scrolled = false;
    let stopped = false;
    const measure = () => {
      if (stopped) return;
      const el = findTarget(step.target);
      if (!el) { setRect(null); return; }
      if (!scrolled) {
        scrolled = true;
        try { el.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' }); } catch { /* old browser */ }
      }
      const r = el.getBoundingClientRect();
      setRect((prev) => (prev && prev.top === r.top && prev.left === r.left && prev.width === r.width && prev.height === r.height ? prev : { top: r.top, left: r.left, width: r.width, height: r.height }));
      setVw(window.innerWidth); setVh(window.innerHeight);
    };
    measure();
    const timer = setInterval(measure, 150);
    window.addEventListener('resize', measure);
    return () => { stopped = true; clearInterval(timer); window.removeEventListener('resize', measure); };
  }, [step, reduced]);

  useLayoutEffect(() => {
    if (cardRef.current) setCardH(cardRef.current.offsetHeight);
  }, [index, rect, vw]);

  // Focus moves into the card, and goes back to where it was when the tour ends
  useEffect(() => { cardRef.current?.focus(); }, [index]);
  useEffect(() => {
    const before = returnFocus.current;
    return () => { try { before?.focus?.(); } catch { /* element is gone */ } };
  }, []);

  const next = useCallback(() => (last ? onClose('finished') : setIndex((i) => i + 1)), [last, onClose]);
  const back = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose('escape'); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); back(); return; }
      if (e.key === 'Tab' && cardRef.current) {
        const items = Array.from(cardRef.current.querySelectorAll('button:not([disabled])'));
        if (!items.length) return;
        const first = items[0];
        const lastItem = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === cardRef.current)) { e.preventDefault(); lastItem.focus(); }
        else if (!e.shiftKey && document.activeElement === lastItem) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [next, back, onClose]);

  const small = vw < 640;
  let cardStyle;
  if (small) {
    cardStyle = { left: 8, right: 8, bottom: 8 };
  } else if (rect) {
    // Below the highlighted part if it fits, else above it, else docked to the bottom of the screen. Always fully on screen.
    const gap = PAD + 12;
    const below = rect.top + rect.height + gap;
    const above = rect.top - gap - cardH;
    let top;
    if (below + cardH <= vh - 8) top = below;
    else if (above >= 8) top = above;
    else top = vh - cardH - 8;
    const topMin = kind === 'page' ? 48 : 8; // keep clear of the look-only banner
    top = Math.min(Math.max(topMin, top), Math.max(topMin, vh - cardH - 8));
    const left = Math.min(Math.max(8, rect.left), Math.max(8, vw - CARD_W - 8));
    cardStyle = { top, left, width: CARD_W };
  } else {
    cardStyle = { top: Math.max(kind === 'page' ? 48 : 8, (vh - cardH) / 2), left: Math.max(8, (vw - CARD_W) / 2), width: CARD_W };
  }

  return createPortal(
    <div data-testid="tour" className="fixed inset-0 z-[80]">
      {/* Catches clicks so the page behind cannot be used during the tour */}
      {kind === 'page' && (
        <div data-testid="tour-banner" className="absolute top-0 inset-x-0 z-10 flex items-center justify-center gap-3 bg-amber-100 text-amber-900 text-xs sm:text-sm font-semibold px-3 py-1.5 border-b border-amber-300 dark:bg-amber-900/40 dark:text-amber-200 dark:border-amber-700">
          <span>{T.pageBanner}</span>
          <button type="button" onClick={() => onClose('skipped')} className="underline font-bold whitespace-nowrap min-h-[28px]">{T.stop}</button>
        </div>
      )}
      <div className="absolute inset-0" aria-hidden="true" onClick={(e) => e.stopPropagation()} style={rect ? undefined : { background: 'rgba(15,23,42,0.6)' }} />
      {rect && (
        <div
          aria-hidden="true"
          data-testid="tour-spot"
          className={reduced ? '' : 'transition-all duration-200'}
          style={{ position: 'fixed', top: rect.top - PAD, left: rect.left - PAD, width: rect.width + PAD * 2, height: rect.height + PAD * 2, borderRadius: 12, boxShadow: '0 0 0 9999px rgba(15,23,42,0.6)', outline: '2px solid #6366f1', pointerEvents: 'none' }}
        />
      )}
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        style={{ position: 'fixed', ...cardStyle }}
        className="bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 p-4 sm:p-5 outline-none dark:bg-slate-900 dark:text-slate-100 dark:border-slate-800"
      >
        <div className="flex items-start justify-between gap-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">{T.stepOf(index + 1, steps.length)}</p>
          <button type="button" onClick={() => onClose('skipped')} aria-label={kind === 'page' ? T.stop : T.skip} className="-mt-1 -mr-1 p-2 rounded-lg text-slate-500 hover:bg-slate-100 min-w-[36px] min-h-[36px] flex items-center justify-center dark:text-slate-400 dark:hover:bg-slate-800">
            <X className="w-4 h-4" />
          </button>
        </div>
        <h2 id={titleId} className="mt-1 text-base sm:text-lg font-extrabold">{step.title}</h2>
        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed dark:text-slate-300">{step.text}</p>
        {step.cta && (
          <button type="button" onClick={() => onCta(step.cta.to)} className="mt-3 w-full min-h-[44px] rounded-xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-700">
            {step.cta.label}
          </button>
        )}
        <div className="mt-4 flex items-center justify-between gap-2">
          <button type="button" onClick={() => onClose('skipped')} className="text-xs font-semibold text-slate-500 hover:text-slate-800 underline min-h-[36px] dark:text-slate-400 dark:hover:text-slate-100">
            {kind === 'page' ? T.stop : T.skip}
          </button>
          <div className="flex items-center gap-2">
            {index > 0 && (
              <button type="button" onClick={back} className="min-h-[40px] px-3 rounded-xl border border-slate-300 text-sm font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/60">{T.back}</button>
            )}
            <button type="button" onClick={next} data-autofocus className="min-h-[40px] px-4 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700">
              {last ? T.finish : T.next}
            </button>
          </div>
        </div>
      </div>
      <div role="status" aria-live="polite" className="sr-only">{`${T.stepOf(index + 1, steps.length)}. ${step.title}`}</div>
    </div>,
    document.body
  );
}
