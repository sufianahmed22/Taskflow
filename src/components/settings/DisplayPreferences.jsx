import React, { useState } from 'react';
import { Type, Palette } from 'lucide-react';
import { TEXT_SIZES, getTextSize, setTextSize } from '../../utils/display';
import { useTheme } from '../../context/ThemeContext';
import { THEME_TEXT } from '../../content/labels';

// "Text size" card for the Settings page. Applies at once and is remembered on this device.
export default function DisplayPreferences() {
  const [size, setSize] = useState(getTextSize);
  const { theme, setTheme } = useTheme();

  const choose = (key) => setSize(setTextSize(key));

  return (
    <section
      aria-labelledby="display-title"
      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 shadow-2xs"
    >
      <div className="flex items-start gap-3">
        <Type className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5 dark:text-indigo-400" aria-hidden="true" />
        <div className="flex-1">
          <h2 id="display-title" className="text-sm font-black text-slate-900 dark:text-slate-100">Text size</h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
            Pick the size that is easiest to read. It is saved on this device only.
          </p>
          <div role="radiogroup" aria-label="Text size" className="flex flex-wrap gap-2 mt-3">
            {Object.entries(TEXT_SIZES).map(([key, info]) => (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={size === key}
                onClick={() => choose(key)}
                className={`min-h-[44px] px-5 rounded-xl border text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${
                  size === key
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'
                }`}
              >
                {info.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-3">
            Moving and fading effects switch off by themselves if your device is set to "reduce motion".
          </p>
        </div>
      </div>

      <div className="flex items-start gap-3 mt-6 pt-6 border-t border-slate-200/80 dark:border-slate-800">
        <Palette className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5 dark:text-indigo-400" aria-hidden="true" />
        <div className="flex-1">
          <h2 id="theme-title" className="text-sm font-black text-slate-900 dark:text-slate-100">{THEME_TEXT.title}</h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{THEME_TEXT.intro}</p>
          <div role="radiogroup" aria-labelledby="theme-title" className="flex flex-wrap gap-2 mt-3">
            {[['light', THEME_TEXT.light], ['dark', THEME_TEXT.dark]].map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={theme === key}
                onClick={() => setTheme(key)}
                className={`min-h-[44px] px-5 rounded-xl border text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${
                  theme === key
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
