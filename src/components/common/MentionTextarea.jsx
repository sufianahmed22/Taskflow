import React, { useId, useRef, useState } from 'react';
import { activeMention, filterPeople, insertMention } from '../../utils/mentions';

// A text box where typing "@" opens a list of people. It follows the "combobox" pattern for screen readers:
// Arrow keys move, Enter or Tab picks, Escape closes. `onPick(person)` tells the parent who was chosen.
export default function MentionTextarea({
  value,
  onChange,
  onPick,
  people = [],
  multiline = true,
  label,
  className = '',
  ...rest
}) {
  const listId = useId();
  const ref = useRef(null);
  const [mention, setMention] = useState(null);
  const [index, setIndex] = useState(0);
  const options = mention ? filterPeople(people, mention.query) : [];
  const open = options.length > 0;

  const refresh = (text, caret) => {
    setMention(activeMention(text, caret));
    setIndex(0);
  };

  const pick = (person) => {
    const res = insertMention(value, mention, person);
    onChange(res.text);
    onPick?.(person);
    setMention(null);
    requestAnimationFrame(() => {
      ref.current?.focus();
      ref.current?.setSelectionRange?.(res.caret, res.caret);
    });
  };

  const onKeyDown = (e) => {
    if (!open) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIndex((i) => (i + 1) % options.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIndex((i) => (i - 1 + options.length) % options.length);
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      pick(options[index]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation(); // do not close the whole window
      setMention(null);
    }
  };

  const Tag = multiline ? 'textarea' : 'input';
  return (
    <div className="relative flex-1 min-w-0">
      <Tag
        ref={ref}
        {...(multiline ? {} : { type: 'text' })}
        {...rest}
        value={value}
        aria-label={label}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? `${listId}-${index}` : undefined}
        onChange={(e) => {
          onChange(e.target.value);
          refresh(e.target.value, e.target.selectionStart ?? e.target.value.length);
        }}
        onKeyDown={onKeyDown}
        onKeyUp={(e) => {
          if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) refresh(value, e.target.selectionStart ?? 0);
        }}
        onClick={(e) => refresh(value, e.target.selectionStart ?? 0)}
        onBlur={() => setTimeout(() => setMention(null), 120)}
        className={className}
      />
      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label="People you can mention"
          className="absolute z-30 left-0 right-0 bottom-full mb-1 max-h-56 overflow-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg py-1"
        >
          {options.map((p, i) => (
            <li
              key={p._id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === index}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(p);
              }}
              onMouseEnter={() => setIndex(i)}
              className={`min-h-[44px] px-3 flex items-center text-sm cursor-pointer ${
                i === index ? 'bg-indigo-600 text-white' : 'text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {p.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
