import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const PUBLIC = ['/', '/pricing', '/about', '/how-to-use', '/register', '/login', '/privacy', '/terms'];

// Counts visits to the public pages (see utils/analytics.js). The counting code is fetched only when it is needed,
// and only after the browser is idle, so it cannot slow the first load.
export default function PageViewTracker() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const isSiteOwner = Boolean(user?.isSiteOwner);
  useEffect(() => {
    if (isSiteOwner || !PUBLIC.includes(pathname)) return undefined;
    const run = () => import('../../utils/analytics').then((m) => m.trackPageView(pathname, { isSiteOwner })).catch(() => {});
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1500));
    const cancel = window.cancelIdleCallback || clearTimeout;
    const id = idle(run, { timeout: 4000 });
    return () => cancel(id);
  }, [pathname, isSiteOwner]);
  return null;
}
