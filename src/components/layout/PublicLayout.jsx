import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import LazyBoundary from '../common/LazyBoundary';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Button, Avatar } from '../ui';
import {
  Layers,
  LayoutDashboard,
  LogIn,
  UserPlus,
  Menu,
  X,
  Shield,
  FileText,
  Info,
  Heart,
  Code2,
  ArrowRight,
  Sun,
  Moon,
} from 'lucide-react';

export default function PublicLayout() {
  const { user } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'How to Use', href: '/how-to-use' },
    { name: 'About', href: '/about' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col text-slate-800 dark:text-slate-100 antialiased selection:bg-indigo-500 selection:text-white transition-colors duration-200">
      {/* Public Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-md shadow-indigo-200 dark:shadow-none group-hover:scale-105 transition-transform">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-lg text-slate-900 dark:text-slate-100 tracking-tight block leading-none">
                TaskFlow
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                MERN Platform
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600 dark:text-slate-300">
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.href}
                className={({ isActive }) =>
                  `transition-colors hover:text-indigo-600 dark:hover:text-indigo-400 ${
                    isActive && link.href !== '/'
                      ? 'text-indigo-600 dark:text-indigo-400 font-bold'
                      : ''
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {/* Theme Toggle Button */}
            {/* <button
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600 dark:text-slate-300" />}
            </button> */}
            {user ? (
              <Link to="/dashboard">
                <Button variant="primary" size="sm" rightIcon={ArrowRight}>
                  Open Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm" leftIcon={LogIn}>
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm" leftIcon={UserPlus}>
                    Get Started Free
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button & Theme Toggle */}
          <div className="flex md:hidden items-center gap-1.5">
            {/* <button
              onClick={toggleTheme}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600 dark:text-slate-300" />}
            </button> */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-slate-200 bg-white px-4 py-4 space-y-3 animate-in fade-in slide-in-from-top-2 duration-150">
            <nav className="space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-indigo-600"
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              {user ? (
                <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="primary" size="sm" className="w-full" rightIcon={ArrowRight}>
                    Open Dashboard
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="block">
                    <Button variant="outline" size="sm" className="w-full" leftIcon={LogIn}>
                      Sign In
                    </Button>
                  </Link>
                  <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="block">
                    <Button variant="primary" size="sm" className="w-full" leftIcon={UserPlus}>
                      Get Started Free
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Page Content */}
      <main className="flex-1">
        <LazyBoundary><Outlet /></LazyBoundary>
      </main>

      {/* Public Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200/80 dark:border-slate-800 mt-16 text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
            {/* Col 1: Brand Info */}
            <div className="md:col-span-1 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold">
                  <Layers className="w-4 h-4" />
                </div>
                <span className="font-extrabold text-base text-slate-900 dark:text-slate-100 tracking-tight">
                  TaskFlow
                </span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">
                A modern full-stack MERN project management & team collaboration platform with multi-tenant workspaces and visual task board workflows.
              </p>
            </div>

            {/* Col 2: Product */}
            <div>
              <p className="font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[11px] mb-3">
                Product
              </p>
              <ul className="space-y-2">
                <li>
                  <Link to="/how-to-use" className="inline-flex items-center min-h-[44px] hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                    How to Use Guide
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard" className="inline-flex items-center min-h-[44px] hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                    Dashboard Console
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="inline-flex items-center min-h-[44px] hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                    Team Sign In
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="inline-flex items-center min-h-[44px] hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                    Create Account
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 3: Company & Story */}
            <div>
              <p className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-3">
                Platform
              </p>
              <ul className="space-y-2">
                <li>
                  <Link to="/about" className="inline-flex items-center min-h-[44px] hover:text-indigo-600 transition-colors">
                    About TaskFlow
                  </Link>
                </li>
                <li>
                  <a
                    href="https://github.com"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center min-h-[44px] hover:text-indigo-600 transition-colors inline-flex items-center gap-1"
                  >
                    GitHub Repository
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 4: Legal */}
            <div>
              <p className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-3">
                Legal & Security
              </p>
              <ul className="space-y-2">
                <li>
                  <Link to="/privacy" className="inline-flex items-center min-h-[44px] hover:text-indigo-600 transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="inline-flex items-center min-h-[44px] hover:text-indigo-600 transition-colors">
                    Terms of Use
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-400 text-[11px]">
            <p>© {new Date().getFullYear()} TaskFlow Inc. Built with React, Express & MongoDB.</p>
            <p className="flex items-center gap-1">
              Crafted with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for portfolio demonstration
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
