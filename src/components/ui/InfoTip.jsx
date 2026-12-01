import React, { useEffect, useId, useRef, useState } from 'react';
import { Info } from 'lucide-react';

// A small keyboard-friendly "i" button that explains a word in plain language.
// - Click / Enter / Space toggles it. Hovering with a mouse shows it too.
// - Escape closes it. Clicking somewhere else closes it.
// - The text is linked to the button with aria-describedby so screen readers read it.
export function InfoTip({ text, label = 'More information', className = '' }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const id = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [open]);

  if (!text) return null;

  return (
    <span
      ref={wrapRef}
      className={`relative inline-flex align-middle ${className}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="relative before:absolute before:-inset-2.5 before:content-[''] inline-flex items-center justify-center w-6 h-6 rounded-full text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        <Info className="w-4 h-4" aria-hidden="true" />
      </button>
      {open && (
        <span
          id={id}
          role="tooltip"
          className="absolute z-[80] left-1/2 -translate-x-1/2 top-full mt-1 w-60 max-w-[80vw] rounded-xl bg-slate-900 text-white text-xs font-medium leading-relaxed p-3 shadow-xl normal-case tracking-normal text-left"
        >
          {text}
        </span>
      )}
    </span>
  );
}

export default InfoTip;
