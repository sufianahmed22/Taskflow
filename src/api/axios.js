import axios, { AxiosError } from 'axios';
import { getToken } from './tokenStore';
import { rewriteApiError } from '../utils/friendlyError';
import { blockedByTutorialLock, TUTORIAL_LOCK_MESSAGE } from '../utils/tutorialLock';

// Ensure baseURL doesn't have accidental trailing slashes
const rawBaseURL = import.meta.env.VITE_API_BASE_URL || '/api';
const baseURL = rawBaseURL.trim().replace(/\/+$/, '');

const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Tell the server which time zone "today / overdue" should be calculated in
const clientTimeZone = (() => {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return undefined; }
})();

api.interceptors.request.use((config) => {
  // A tutorial on a real page is look-only: refuse any change right here, before it can reach the server
  if (blockedByTutorialLock(config)) {
    const response = { data: { success: false, message: TUTORIAL_LOCK_MESSAGE }, status: 403, statusText: 'Forbidden', headers: {}, config };
    return Promise.reject(new AxiosError(TUTORIAL_LOCK_MESSAGE, 'ERR_TUTORIAL_LOCK', config, null, response));
  }
  if (clientTimeZone) config.headers['X-Timezone'] = clientTimeZone;
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turn technical errors into "what happened + what to do next" (original text kept in error.originalMessage)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const code = error?.response?.data?.code;
    if ((code === 'PLAN_LIMIT' || code === 'SUBSCRIPTION_REQUIRED' || code === 'WORKSPACE_LIMIT') && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('taskflow:plan-limit', { detail: { message: error.response.data.message } }));
    }
    return Promise.reject(rewriteApiError(error));
  }
);

export default api;
