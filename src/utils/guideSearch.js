import { GUIDES, JOB_IDS, JOB_LABELS, GLOSSARY, SITE_FAQ, TASK_LIFECYCLE } from '../content/guides';

// Flat, searchable list of every piece of help text. Each entry points to a section id on /how-to-use.
export const buildSearchIndex = () => {
  const index = [];
  const add = (sectionId, group, title, text) =>
    index.push({ sectionId, group, title, text: `${title} ${text}`.toLowerCase(), body: text });

  const everyone = GUIDES.everyone;
  everyone.steps.forEach((s) => add('getting-started', 'Getting started', s.title, `${s.action} ${s.result}`));

  JOB_IDS.forEach((id) => {
    const g = GUIDES[id];
    const group = JOB_LABELS[id];
    const section = `job-${id}`;
    add(section, group, g.title, `${g.summary} ${g.who}`);
    g.steps.forEach((s) => add(section, group, s.title, `${s.action} ${s.result}`));
    g.tasks.forEach((t) => add(section, group, t.title, t.steps.join(' ')));
    g.can.forEach((t) => add(section, group, 'You can', t));
    g.cannot.forEach((t) => add(section, group, 'You cannot', t));
    g.rules.forEach((t) => add(section, group, 'Rules and limits', t));
    g.routine.forEach((t) => add(section, group, 'Daily routine', t));
    g.problems.forEach((p) => add(section, group, p.q, p.a));
    g.words.forEach((w) => add(section, group, w.term, w.meaning));
  });

  TASK_LIFECYCLE.forEach((s) => add('lifecycle', 'Task life cycle', s.stage, `${s.meaning} ${s.who}`));
  GLOSSARY.forEach((w) => add('glossary', 'Glossary', w.term, w.meaning));
  SITE_FAQ.forEach((f) => add('faq', 'FAQ', f.q, f.a));
  return index;
};

let cached = null;
const getIndex = () => {
  if (!cached) cached = buildSearchIndex();
  return cached;
};

const snippet = (body, words) => {
  const lower = body.toLowerCase();
  let at = -1;
  for (const w of words) {
    at = lower.indexOf(w);
    if (at !== -1) break;
  }
  if (at === -1 || body.length <= 160) return body.slice(0, 160);
  const start = Math.max(0, at - 50);
  return `${start > 0 ? '…' : ''}${body.slice(start, start + 160)}${start + 160 < body.length ? '…' : ''}`;
};

// Every word typed must appear somewhere in the entry. Returns at most `limit` hits.
export const searchHelp = (query, limit = 40) => {
  const words = String(query || '').toLowerCase().split(/\s+/).filter((w) => w.length > 1);
  if (!words.length) return [];
  const hits = [];
  for (const entry of getIndex()) {
    if (words.every((w) => entry.text.includes(w))) {
      const titleHit = words.every((w) => entry.title.toLowerCase().includes(w));
      hits.push({ ...entry, score: titleHit ? 2 : 1, snippet: snippet(entry.body, words) });
    }
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
};
