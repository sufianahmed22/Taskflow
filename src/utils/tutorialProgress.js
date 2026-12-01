// Which page tutorials this person finished (only a convenience, kept in this browser; nothing is sent anywhere)
const KEY = 'taskflow_tutorials_done';

export const finishedTutorials = () => {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};

export const markTutorialFinished = (pageId) => {
  try {
    const list = finishedTutorials();
    if (!list.includes(pageId)) localStorage.setItem(KEY, JSON.stringify([...list, pageId]));
  } catch { /* storage is optional */ }
};

// The one-time "Take a quick tour?" question on the first visit to the dashboard, remembered per person in this browser
const welcomeKey = (userId) => `taskflow_welcome_tour_v1:${userId}`;

export const welcomeAnswered = (userId) => {
  try { return localStorage.getItem(welcomeKey(userId)) === '1'; } catch { return true; } // blocked storage: do not nag
};

export const markWelcomeAnswered = (userId) => {
  try { localStorage.setItem(welcomeKey(userId), '1'); } catch { /* storage is optional */ }
};
