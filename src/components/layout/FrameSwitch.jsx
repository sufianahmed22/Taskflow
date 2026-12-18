import React, { Suspense } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { lazyPage } from '../../utils/lazyPage';
import { PageLoading } from '../common/LazyBoundary';
import SiteLayout from './SiteLayout';

const AppLayout = lazyPage(() => import('./AppLayout'));

// The Site Owner has no workspaces, so they get their own frame with the website tabs (/site and everything under it) and /settings.
// Everyone else gets the normal app, and /site is not for them.
const SITE_OWNER_PAGES = ['/site', '/settings'];

export default function FrameSwitch() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const onPage = (base) => pathname === base || pathname.startsWith(`${base}/`);

  if (user?.isSiteOwner) {
    if (!SITE_OWNER_PAGES.some(onPage)) return <Navigate to="/site" replace />;
    return <SiteLayout />;
  }
  if (onPage('/site')) return <Navigate to="/dashboard" replace />;
  return (
    <Suspense fallback={<PageLoading />}>
      <AppLayout />
    </Suspense>
  );
}
