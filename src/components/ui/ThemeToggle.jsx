import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { THEME_TEXT } from '../../content/labels';

// One theme switch used everywhere.
//  variant="compact"  -> icon only (top bars)
//  variant="labelled" -> icon + words (menus)
// aria-pressed is true while dark mode is on.
export default function ThemeToggle({ variant = 'compact', className = '' }) {
  const { isDark, toggleTheme } = useTheme();
  const action = isDark ? THEME_TEXT.toLight : THEME_TEXT.toDark;
  const Icon = isDark ? Sun : Moon;
  const base =
    'min-w-[44px] min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500';
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={action}
      aria-pressed={isDark}
      title={action}
      data-testid="theme-toggle"
      className={`${base} ${variant === 'labelled' ? 'px-3 text-sm font-semibold w-full justify-start' : 'p-2'} ${className}`}
    >
      <Icon className={`w-4 h-4 ${isDark ? 'text-amber-400' : 'text-slate-600'}`} aria-hidden="true" />
      {variant === 'labelled' && <span>{action}</span>}
    </button>
  );
}
