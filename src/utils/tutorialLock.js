// While a page tutorial runs on the REAL page, nothing may be changed. This is the one switch for that.
// api/axios.js checks it before every request, so a change is refused here, on the device, and never reaches the server.
let locked = false;

export const TUTORIAL_LOCK_MESSAGE = 'This is a tutorial. You can look but not change anything, so nothing was saved.';

// Harmless "what would happen" questions that use POST but change nothing
const ALLOWED_WHEN_LOCKED = [/^\/tasks\/recurrence\/preview$/];

export const isTutorialLocked = () => locked;
export const setTutorialLocked = (value) => {
  locked = Boolean(value);
};

// true when this request must be refused
export const blockedByTutorialLock = (config) => {
  if (!locked) return false;
  const method = String(config?.method || 'get').toLowerCase();
  if (method === 'get' || method === 'head' || method === 'options') return false;
  const path = String(config?.url || '').split('?')[0];
  return !ALLOWED_WHEN_LOCKED.some((re) => re.test(path));
};
