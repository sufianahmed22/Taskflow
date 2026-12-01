// Helpers for @mentions. A "person" here is { _id, name }.

export const peopleFromMembers = (members = [], selfId) =>
  members
    .map((m) => m?.userId || m)
    .filter((u) => u && u._id && u.name && !u.isSuperAdmin && String(u._id) !== String(selfId))
    .map((u) => ({ _id: String(u._id), name: u.name, avatar: u.avatar }));

// The "@word" being typed right before the cursor (or null)
export const activeMention = (text, caret) => {
  const before = text.slice(0, caret);
  const m = before.match(/(^|\s)@([^\s@]{0,30})$/);
  if (!m) return null;
  return { start: caret - m[2].length - 1, query: m[2] };
};

export const filterPeople = (people, query, limit = 6) => {
  const q = query.toLowerCase();
  const starts = [];
  const contains = [];
  for (const p of people) {
    const name = p.name.toLowerCase();
    if (name.startsWith(q) || name.split(/\s+/).some((w) => w.startsWith(q))) starts.push(p);
    else if (q && name.includes(q)) contains.push(p);
  }
  return [...starts, ...contains].slice(0, limit);
};

// Put "@Name " in place of the word being typed
export const insertMention = (text, mention, person) => {
  const caret = mention.start + 1 + mention.query.length;
  const insert = `@${person.name} `;
  return { text: text.slice(0, mention.start) + insert + text.slice(caret), caret: mention.start + insert.length };
};

// Ids to send: only the people picked AND still written in the text (max 10)
export const mentionIdsFor = (text, picked) => {
  const ids = [];
  for (const p of picked) {
    if (text.includes(`@${p.name}`) && !ids.includes(p._id)) ids.push(p._id);
  }
  return ids.slice(0, 10);
};

// Split a message into plain pieces and "@Name" pieces (for highlighting). Longest names first so
// "@Ann Lee" wins over "@Ann".
export const splitMentions = (text, people) => {
  const names = [...new Set(people.map((p) => p.name))].sort((a, b) => b.length - a.length);
  if (!names.length || !text) return [{ text: text || '', mention: false }];
  const escaped = names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const re = new RegExp(`(@(?:${escaped.join('|')}))(?![\\p{L}\\p{N}])`, 'gu');
  const out = [];
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > last) out.push({ text: text.slice(last, m.index), mention: false });
    out.push({ text: m[1], mention: true });
    last = m.index + m[1].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), mention: false });
  return out;
};
