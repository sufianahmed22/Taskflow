import React, { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, CheckCircle2, XCircle, ArrowRight, Link2, Check } from 'lucide-react';

// Reusable pieces used by the public /how-to-use page and by the Dashboard "How to use" tab.

export const Disclosure = ({ title, children, open, onToggle, defaultOpen = false, className = '' }) => {
  const [inner, setInner] = useState(defaultOpen);
  const isOpen = open === undefined ? inner : open;
  const toggle = () => (onToggle ? onToggle(!isOpen) : setInner(!isOpen));
  const id = useId();
  return (
    <div className={`rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 ${className}`}>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={isOpen}
        aria-controls={`${id}-body`}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 min-h-[44px] text-left font-bold text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-xl"
      >
        <span>{title}</span>
        <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {/* print-open: shown when printing even if collapsed */}
      <div id={`${id}-body`} hidden={!isOpen} className="print-open px-4 pb-4 text-sm text-slate-600 dark:text-slate-300">
        {children}
      </div>
    </div>
  );
};

export const AnchorHeading = ({ id, level = 2, children, className = '' }) => {
  const [copied, setCopied] = useState(false);
  const Tag = `h${level}`;
  const copy = async () => {
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.hash = id;
    }
  };
  return (
    <Tag id={id} className={`group scroll-mt-24 flex items-center gap-2 ${className}`}>
      <span>{children}</span>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copy link to section: ${typeof children === 'string' ? children : id}`}
        className="print:hidden opacity-60 hover:opacity-100 focus:opacity-100 p-1.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md text-slate-500 hover:text-indigo-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:text-indigo-400"
      >
        {copied ? <Check className="w-4 h-4 text-green-600 dark:text-green-400" aria-hidden="true" /> : <Link2 className="w-4 h-4" aria-hidden="true" />}
        <span className="sr-only" aria-live="polite">{copied ? 'Link copied' : ''}</span>
      </button>
    </Tag>
  );
};

// Numbered "first steps". If onToggle is given each step gets a "done" checkbox (Dashboard tab).
export const Steps = ({ steps, doneMap, onToggle, showLinks = true }) => (
  <ol className="space-y-3">
    {steps.map((s, i) => {
      const done = Boolean(doneMap && doneMap[i]);
      return (
        <li key={s.title} className={`flex gap-3 rounded-xl border p-4 ${done ? 'border-green-300 bg-green-50 dark:border-green-700 dark:bg-green-900/20' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60'}`}>
          <span aria-hidden="true" className="shrink-0 w-8 h-8 rounded-full bg-indigo-600 text-white text-sm font-bold flex items-center justify-center">{i + 1}</span>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="font-bold text-slate-900 dark:text-slate-100 text-sm">{s.title}</p>
            <p className="text-sm text-slate-600 dark:text-slate-300"><span className="font-semibold">What to do: </span>{s.action}</p>
            <p className="text-sm text-slate-600 dark:text-slate-300"><span className="font-semibold">What you will see: </span>{s.result}</p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {showLinks && s.link && (
                <Link to={s.link} className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-0 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline print:hidden">
                  Take me there <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              )}
              {onToggle && (
                <label className="inline-flex items-center gap-2 min-h-[44px] sm:min-h-0 text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
                  <input type="checkbox" checked={done} onChange={() => onToggle(i)} className="w-4 h-4 accent-indigo-600" />
                  Mark as done
                </label>
              )}
            </div>
          </div>
        </li>
      );
    })}
  </ol>
);

export const HowTasks = ({ tasks, openId, onOpenChange }) => (
  <div className="space-y-2">
    {tasks.map((t) => (
      <Disclosure
        key={t.id}
        title={t.title}
        open={openId === undefined ? undefined : openId === t.id}
        onToggle={onOpenChange ? (o) => onOpenChange(o ? t.id : null) : undefined}
      >
        <ol className="list-decimal pl-5 space-y-1.5 marker:font-bold marker:text-indigo-600 dark:marker:text-indigo-400">
          {t.steps.map((s) => <li key={s}>{s}</li>)}
        </ol>
      </Disclosure>
    ))}
  </div>
);

export const CanCannot = ({ can, cannot }) => (
  <div className="grid sm:grid-cols-2 gap-4">
    <div className="rounded-xl border border-green-200 dark:border-green-800 bg-green-50/60 dark:bg-green-900/10 p-4">
      <p className="font-bold text-sm text-green-800 dark:text-green-300 mb-2">What you can do</p>
      <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-200">
        {can.map((c) => (
          <li key={c} className="flex gap-2"><CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5 dark:text-green-400" aria-hidden="true" /><span>{c}</span></li>
        ))}
      </ul>
    </div>
    <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50/60 dark:bg-rose-900/10 p-4">
      <p className="font-bold text-sm text-rose-800 dark:text-rose-300 mb-2">What you cannot do</p>
      <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-200">
        {cannot.map((c) => (
          <li key={c} className="flex gap-2"><XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5 dark:text-rose-400" aria-hidden="true" /><span>{c}</span></li>
        ))}
      </ul>
    </div>
  </div>
);

export const BulletList = ({ items }) => (
  <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-200 marker:text-indigo-500">
    {items.map((i) => <li key={i}>{i}</li>)}
  </ul>
);

export const Problems = ({ items }) => (
  <div className="space-y-2">
    {items.map((p) => (
      <Disclosure key={p.q} title={p.q}><p>{p.a}</p></Disclosure>
    ))}
  </div>
);

export const WordList = ({ items }) => (
  <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
    {items.map((w) => (
      <div key={w.term}>
        <dt className="font-bold text-slate-900 dark:text-slate-100">{w.term}</dt>
        <dd className="text-slate-600 dark:text-slate-300">{w.meaning}</dd>
      </div>
    ))}
  </dl>
);

// The whole guide for one job, in the same order everywhere
export const JobGuide = ({ guide, headingLevel = 3 }) => {
  const H = `h${headingLevel}`;
  const Sub = ({ children }) => <H className="text-sm font-black uppercase tracking-wide text-slate-500 dark:text-slate-400 mt-6 mb-2">{children}</H>;
  return (
    <div className="space-y-2">
      <p className="text-sm text-slate-700 dark:text-slate-200">{guide.summary}</p>
      <p className="text-sm text-slate-600 dark:text-slate-300"><span className="font-bold">Who you are: </span>{guide.who}</p>
      <Sub>Your first 10 minutes</Sub>
      <Steps steps={guide.steps} />
      <Sub>Everyday tasks, step by step</Sub>
      <HowTasks tasks={guide.tasks} />
      <Sub>What you can and cannot do</Sub>
      <CanCannot can={guide.can} cannot={guide.cannot} />
      <Sub>Rules and limits</Sub>
      <BulletList items={guide.rules} />
      <Sub>Your daily routine</Sub>
      <BulletList items={guide.routine} />
      <Sub>Common problems and fixes</Sub>
      <Problems items={guide.problems} />
      <Sub>Words you will see</Sub>
      <WordList items={guide.words} />
    </div>
  );
};
