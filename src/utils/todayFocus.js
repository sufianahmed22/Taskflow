// Plain-language "what needs you now" for the dashboard. Pure functions, easy to test.

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

// Whole days from today to the due date: 0 = today, 1 = tomorrow, -2 = two days late
export const dayDiff = (due, now = new Date()) => {
  const d = new Date(due);
  if (!due || Number.isNaN(d.getTime())) return null;
  return Math.round((startOfDay(d) - startOfDay(now)) / 86400000);
};

export const dueText = (due, now = new Date()) => {
  const n = dayDiff(due, now);
  if (n === null) return '';
  if (n === -1) return '1 day late';
  if (n < -1) return `${-n} days late`;
  if (n === 0) return 'Today';
  if (n === 1) return 'Tomorrow';
  if (n <= 6) return `In ${n} days`;
  return new Date(due).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
};

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

const joinWords = (parts) => (parts.length <= 1 ? parts.join('') : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`);

// tasks: the person's own tasks. isLead: Owner, Admin or project supervisor (they also check other people's work).
export const buildFocus = ({ tasks = [], stats = null, isLead = false, now = new Date() }) => {
  const open = tasks.filter((t) => t.status !== 'done');
  const withDays = open.map((t) => ({ task: t, days: dayDiff(t.dueDate, now) }));
  const late = withDays.filter((x) => x.days !== null && x.days < 0);
  const today = withDays.filter((x) => x.days === 0);
  const waiting = isLead ? Number(stats?.tasks?.inReview) || 0 : 0;
  const lateAll = Math.max(late.length, 0);

  const order = (a, b) => {
    const rank = (x) => (x.days === null ? 3 : x.days < 0 ? 0 : x.days === 0 ? 1 : 2);
    return rank(a) - rank(b) || (a.days ?? 0) - (b.days ?? 0);
  };
  const items = [...withDays].sort(order).slice(0, 5).map((x) => ({ task: x.task, days: x.days, text: dueText(x.task.dueDate, now), late: x.days !== null && x.days < 0 }));

  const parts = [];
  if (lateAll) parts.push(plural(lateAll, 'late task', 'late tasks'));
  if (today.length) parts.push(plural(today.length, 'task due today', 'tasks due today'));
  if (waiting) parts.push(plural(waiting, 'task waiting for your check', 'tasks waiting for your check'));
  const sentence = parts.length ? `You have ${joinWords(parts)}.` : open.length ? 'Nothing is late and nothing is due today.' : 'You have nothing to do right now.';

  let primary;
  if (waiting > 0) primary = { label: 'Check work waiting for you', to: '/tasks' };
  else if (lateAll > 0) primary = { label: 'See what is late', to: '/tasks' };
  else primary = { label: open.length ? 'Open my tasks' : 'Open the tasks board', to: '/tasks' };

  return { late: lateAll, dueToday: today.length, waiting, openCount: open.length, items, sentence, primary };
};
