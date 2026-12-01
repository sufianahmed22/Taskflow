// "Mark as done" ticks for the guide steps. Stored only in this browser; the page works without storage.
const key = (userId, job) => `taskflow_help_progress_v1:${userId || 'anon'}:${job}`;

export const loadProgress = (userId, job, length) => {
  const empty = Array.from({ length }, () => false);
  try {
    const raw = window.localStorage.getItem(key(userId, job));
    if (!raw) return empty;
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return empty;
    return empty.map((_, i) => arr[i] === true);
  } catch {
    return empty;
  }
};

export const saveProgress = (userId, job, values) => {
  try {
    window.localStorage.setItem(key(userId, job), JSON.stringify(values));
    return true;
  } catch {
    return false;
  }
};

export const percentDone = (values) => (values.length ? Math.round((values.filter(Boolean).length / values.length) * 100) : 0);
