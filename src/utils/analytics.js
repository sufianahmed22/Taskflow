// Anonymous, cookie-free page-view counting for the PUBLIC pages (the Site Owner reads it on the Visitors tab).
// Loaded after the page is interactive, so it never delays the first paint.
// It sends: the page, the website the visitor came from (name only), campaign tags, a phone/tablet/desktop word,
// and (for 1 visit in 5) two loading scores. It never sends cookies, ids, query strings or anything from signed-in pages.
const PUBLIC_PATHS = ['/', '/pricing', '/about', '/how-to-use', '/register', '/login', '/privacy', '/terms'];
const API = (import.meta.env.VITE_API_BASE_URL || '/api').trim().replace(/\/+$/, '');

let firstView = true;
let lastPath = '';
let vitalsStarted = false;

export const isTrackable = (pathname, { nav = typeof navigator !== 'undefined' ? navigator : {}, host = typeof location !== 'undefined' ? location.hostname : '' } = {}) => {
  if (!PUBLIC_PATHS.includes(pathname)) return false;
  if (!host || host === 'localhost' || host === '127.0.0.1' || host === '[::1]') return false;
  if (nav.doNotTrack === '1' || nav.globalPrivacyControl === true || nav.webdriver === true) return false;
  return true;
};

const deviceWord = () => {
  const w = window.innerWidth;
  return w < 640 ? 'phone' : w < 1024 ? 'tablet' : 'desktop';
};

const send = (payload) => {
  try {
    const body = JSON.stringify(payload);
    const url = `${API}/collect`;
    const blob = new Blob([body], { type: 'application/json' });
    if (!(navigator.sendBeacon && navigator.sendBeacon(url, blob))) {
      fetch(url, { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true, credentials: 'omit' }).catch(() => {});
    }
  } catch {
    // counting must never break the page
  }
};

const referrerHost = () => {
  try {
    const host = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : '';
    return host && host !== location.hostname ? host : '';
  } catch {
    return '';
  }
};

const trackVitals = (path) => {
  if (vitalsStarted || Math.random() > 0.2 || typeof PerformanceObserver === 'undefined') return;
  vitalsStarted = true;
  let lcp = null;
  let cls = 0;
  try {
    new PerformanceObserver((l) => { const e = l.getEntries(); lcp = e[e.length - 1].startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  } catch {
    return;
  }
  const flush = () => {
    if (document.visibilityState !== 'hidden' || lcp === null) return;
    document.removeEventListener('visibilitychange', flush);
    send({ type: 'vitals', path, lcp: Math.round(lcp), cls: Math.round(cls * 1000) / 1000 });
  };
  document.addEventListener('visibilitychange', flush);
};

export const trackPageView = (pathname, { isSiteOwner = false } = {}) => {
  if (isSiteOwner || !isTrackable(pathname) || pathname === lastPath) return false;
  lastPath = pathname;
  const params = new URLSearchParams(location.search);
  const payload = { type: 'view', path: pathname, device: deviceWord() };
  if (firstView) {
    const ref = referrerHost();
    if (ref) payload.referrer = ref;
    for (const [key, name] of [['utm_source', 'utmSource'], ['utm_medium', 'utmMedium'], ['utm_campaign', 'utmCampaign']]) {
      const v = params.get(key);
      if (v) payload[name] = v.slice(0, 60);
    }
    trackVitals(pathname);
  }
  firstView = false;
  send(payload);
  return true;
};

export const resetAnalyticsForTests = () => { firstView = true; lastPath = ''; vitalsStarted = false; };
