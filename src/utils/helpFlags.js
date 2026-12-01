// Small "remember this for this person" flags for the onboarding checklist and the board tour.
// Everything is wrapped in try/catch: storage can be blocked, and the site must still work then.

const read = (key) => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key, value) => {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
};

export const EVENTS = {
  reopenChecklist: 'taskflow:reopen-checklist',
  replayTour: 'taskflow:replay-tour',
};

const emit = (name) => {
  try {
    window.dispatchEvent(new Event(name));
  } catch {
    /* ignore */
  }
};

// ---------- onboarding checklist ----------
const checklistKey = (userId) => `taskflow_onboarding_v1:${userId || 'anon'}`;

export const loadChecklist = (userId) => {
  try {
    const parsed = JSON.parse(read(checklistKey(userId)) || '{}');
    return { dismissed: Boolean(parsed.dismissed), manual: parsed.manual && typeof parsed.manual === 'object' ? parsed.manual : {} };
  } catch {
    return { dismissed: false, manual: {} };
  }
};

export const saveChecklist = (userId, state) =>
  write(checklistKey(userId), JSON.stringify({ dismissed: Boolean(state.dismissed), manual: state.manual || {} }));

export const reopenChecklist = (userId) => {
  const current = loadChecklist(userId);
  saveChecklist(userId, { ...current, dismissed: false });
  emit(EVENTS.reopenChecklist);
};

// ---------- Board tour ----------
const tourKey = (userId) => `taskflow_tour_kanban_v1:${userId || 'anon'}`;

export const hasSeenTour = (userId) => read(tourKey(userId)) === 'done';
export const markTourSeen = (userId) => write(tourKey(userId), 'done');

export const replayTour = (userId) => {
  write(tourKey(userId), null);
  emit(EVENTS.replayTour);
};
