import React from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Layers, Code2, Sliders, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../ui/ThemeToggle';
import LazyBoundary from '../common/LazyBoundary';
import { SITE_TEXT as T } from '../../content/labels';

// A small frame for the Site Owner, who has no workspaces: just the website details, settings and sign out.
export default function SiteLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const link = ({ isActive }) =>
    `inline-flex items-center gap-2 min-h-[44px] px-3 rounded-xl text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300'
        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
    }`;

  const signOut = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col antialiased transition-colors duration-200">
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2">
          <Link to="/site" className="flex items-center gap-2.5 min-h-[44px]">
            <span className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <Layers className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-extrabold text-base tracking-tight text-slate-800 dark:text-slate-100">TaskFlow</span>
            <span className="hidden sm:inline text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">{T.badge}</span>
          </Link>
          <nav aria-label={T.navLabel} className="flex items-center gap-1">
            <NavLink to="/site" className={link}>
              <Code2 className="w-4 h-4" aria-hidden="true" />
              {T.title}
            </NavLink>
            <NavLink to="/settings" className={link}>
              <Sliders className="w-4 h-4" aria-hidden="true" />
              {T.settings}
            </NavLink>
            <ThemeToggle />
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              {T.signOut}
            </button>
          </nav>
        </div>
      </header>
      <main className="flex-1 px-4 py-6 sm:py-8">
        <p className="sr-only">{user?.email}</p>
        <LazyBoundary>
          <Outlet />
        </LazyBoundary>
      </main>
    </div>
  );
}
