import React from 'react';
import { splitMentions } from '../../utils/mentions';

// Shows a message with the "@Name" parts highlighted. Plain text only: nothing is ever turned into HTML.
export default function MentionText({ text, people = [], mentionClass = 'font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/50 rounded px-0.5' }) {
  return (
    <>
      {splitMentions(text, people).map((part, i) =>
        part.mention ? (
          <span key={i} className={mentionClass}>{part.text}</span>
        ) : (
          <React.Fragment key={i}>{part.text}</React.Fragment>
        )
      )}
    </>
  );
}
