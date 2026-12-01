// Optional Authorization-header fallback for browsers that block third-party cookies
// (Safari/ITP, Brave, Firefox strict mode) when the API lives on a different site than the front end.
// It is OFF by default: the httpOnly cookie is the safer option. Enable with VITE_USE_BEARER_FALLBACK=true.
// The token is kept in sessionStorage (cleared when the tab closes), never localStorage.
const KEY = 'taskflow_token';
const enabled = () => import.meta.env.VITE_USE_BEARER_FALLBACK === 'true';

export const rememberToken = (token) => {
  if (!enabled() || !token) return;
  try { sessionStorage.setItem(KEY, token); } catch { /* storage unavailable */ }
};

export const getToken = () => {
  if (!enabled()) return null;
  try { return sessionStorage.getItem(KEY); } catch { return null; }
};

export const clearToken = () => {
  try { sessionStorage.removeItem(KEY); } catch { /* storage unavailable */ }
};
