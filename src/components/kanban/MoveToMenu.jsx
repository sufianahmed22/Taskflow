import React, { useId } from 'react';

// "Move to..." on every card: a plain choice list that works with keyboard, screen reader and touch,
// for people who cannot (or do not want to) drag.
export default function MoveToMenu({ task, columns, onMove }) {
  const id = useId();
  if (!onMove) return null;

  const stop = (e) => e.stopPropagation();

  return (
    // stop clicks, key presses and touches from opening the card or starting a drag
    <div
      className="mt-2"
      onClick={stop}
      onPointerDown={stop}
      onMouseDown={stop}
      onTouchStart={stop}
      onKeyDown={stop}
    >
      <label htmlFor={id} className="sr-only">
        {`Move "${task.title}" to another column`}
      </label>
      <select
        id={id}
        value=""
        onChange={(e) => {
          if (e.target.value) onMove(task, e.target.value);
        }}
        className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 px-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        <option value="">Move to…</option>
        {columns
          .filter((c) => c.id !== task.status)
          .map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
      </select>
    </div>
  );
}
