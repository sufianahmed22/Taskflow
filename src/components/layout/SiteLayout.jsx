import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Layers, LayoutDashboard, Users, Search, Gauge, HeartPulse, CreditCard, Code2, Sliders, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../ui/ThemeToggle';
import LazyBoundary from '../common/LazyBoundary';
import { SITE_TEXT as S, SITE_DASH_TEXT as T } from '../../content/labels';

const TABS = [
  { to: '/site', end: true, label: T.tabs.dashboard, icon: LayoutDashboard },
  { to: '/site/visitors', label: T.tabs.visitors, icon: Users },
  { to: '/site/seo', label: T.tabs.seo, icon: Search },
  { to: '/site/performance', label: T.tabs.performance, icon: Gauge },
  { to: '/site/health', label: T.tabs.health, icon: HeartPulse },
  { to: '/site/billing', label: T.tabs.billing, icon: CreditCard },
  { to: '/site/developer', label: T.tabs.developer, icon: Code2 },
];

// The Site Owner's frame: a left menu (a drawer on phones) with the website tabs, settings and sign out.
export default function SiteLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => { setOpen(false); }, [pathname]);

  // While the phone menu is open the page behind it must not scroll
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  const link = ({ isActive }) =>
    `flex items-center gap-3 min-h-[44px] px-3 rounded-xl text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300'
        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
    }`;

  const signOut = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col md:flex-row antialiased transition-colors">
      {/* Phone top bar */}
      <div className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-2 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <Link to="/site" className="flex items-center gap-2.5 min-h-[44px]">
          <span className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center"><Layers className="w-5 h-5" aria-hidden="true" /></span>
          <span className="font-extrabold text-base tracking-tight">TaskFlow</span>
        </Link>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="site-menu" aria-label={open ? T.closeMenu : T.menu}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">
            {open ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <aside id="site-menu"
        className={`fixed md:sticky top-0 left-0 z-40 max-md:h-dvh md:h-screen w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-200 ease-in-out md:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs"><Layers className="w-5 h-5" aria-hidden="true" /></span>
          <div className="min-w-0">
            <p className="font-extrabold text-lg leading-tight tracking-tight">TaskFlow</p>
            <p className="text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-300">{S.badge}</p>
          </div>
        </div>
        <nav aria-label={S.navLabel} className="flex-1 overflow-y-auto overscroll-contain p-3 space-y-1">
          {TABS.map(({ to, end, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={end} className={link}>
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
          <div className="my-2 border-t border-slate-100 dark:border-slate-800" />
          <NavLink to="/settings" className={link}>
            <Sliders className="w-4 h-4 shrink-0" aria-hidden="true" />
            {S.settings}
          </NavLink>
        </nav>
        <div className="p-3 border-t border-slate-100 dark:border-slate-800 space-y-1">
          <p className="px-3 text-xs text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
          <div className="hidden md:block"><ThemeToggle variant="labelled" className="w-full justify-start px-3" /></div>
          <button type="button" onClick={signOut}
            className="w-full flex items-center gap-3 min-h-[44px] px-3 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800">
            <LogOut className="w-4 h-4" aria-hidden="true" />
            {S.signOut}
          </button>
        </div>
      </aside>

      {open && <div onClick={() => setOpen(false)} className="md:hidden fixed inset-0 bg-slate-900/40 z-30 backdrop-blur-2xs" aria-hidden="true" />}

      <main className="flex-1 min-w-0 px-4 py-6 sm:px-6 md:px-8 md:py-8 max-w-6xl w-full mx-auto">
        <LazyBoundary>
          <Outlet />
        </LazyBoundary>
      </main>
    </div>
  );
}
