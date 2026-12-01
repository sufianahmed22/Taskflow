import React, { useState, useRef, useEffect } from 'react';
import { NavLink, Outlet, useLocation, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { useTheme } from '../../context/ThemeContext';
import { Avatar, Button, Modal, Input } from '../ui';
import { GlobalSearchModal } from './GlobalSearchModal';
import { NotificationBell } from '../notifications/NotificationBell';
import HelpButton from '../help/HelpPanel';
import TutorialButton from '../tutorial/TutorialButton';
import LazyBoundary from '../common/LazyBoundary';
import WelcomeTourPrompt from '../tutorial/WelcomeTourPrompt';
import FeedbackButton from '../feedback/FeedbackButton';
import useMediaQuery from '../../hooks/useMediaQuery';
import VerifyEmailBanner from './VerifyEmailBanner';
import {
  BarChart3,
  Trophy,
  History,
  Users,
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Sliders,
  LogIn,
  UserPlus,
  Bell,
  Search,
  Menu,
  X,
  ChevronDown,
  Layers,
  LogOut,
  User,
  Plus,
  Check,
  Building2,
  Shield,
  Sun,
  Moon,
} from 'lucide-react';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const {
    workspaces,
    currentWorkspace,
    switchWorkspace,
    createWorkspace,
  } = useWorkspace();
  const { theme, toggleTheme, isDark } = useTheme();

  // The bell and the help button are mounted once, in the bar that is on screen (not once in each bar)
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [workspaceDropdownOpen, setWorkspaceDropdownOpen] = useState(false);
  const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);

  // New Workspace Modal
  const [isNewWsModalOpen, setIsNewWsModalOpen] = useState(false);
  const [wsName, setWsName] = useState('');
  const [wsDescription, setWsDescription] = useState('');
  const [isCreatingWs, setIsCreatingWs] = useState(false);
  const [wsError, setWsError] = useState('');

  const location = useLocation();
  const navigate = useNavigate();

  const profileRef = useRef(null);
  const workspaceRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileDropdownOpen(false);
      }
      if (workspaceRef.current && !workspaceRef.current.contains(e.target)) {
        setWorkspaceDropdownOpen(false);
      }
    };
    const handleGlobalKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsGlobalSearchOpen((prev) => !prev);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    setProfileDropdownOpen(false);
    await logout();
    navigate('/login');
  };

  const handleCreateWorkspace = async (e) => {
    e.preventDefault();
    if (!wsName.trim()) {
      setWsError('Workspace name is required');
      return;
    }

    setIsCreatingWs(true);
    setWsError('');

    const res = await createWorkspace(wsName, wsDescription);
    setIsCreatingWs(false);

    if (res.success) {
      setWsName('');
      setWsDescription('');
      setIsNewWsModalOpen(false);
      setWorkspaceDropdownOpen(false);
    } else {
      setWsError(res.message);
    }
  };

  const isWorkspaceOwner = workspaces.some(
    (ws) => (ws.ownerId?._id || ws.ownerId) === user?._id
  );
  const canCreateWorkspace = !user?.isSuperAdmin && user?.accountType !== 'member' && !isWorkspaceOwner;

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Projects', href: '/projects', icon: FolderKanban },
    { name: 'Tasks', href: '/tasks', icon: CheckSquare },
    { name: 'Leaderboard', href: '/leaderboard', icon: Trophy },
    { name: 'Reports', href: '/reports', icon: BarChart3 },
    ...((user?.isSuperAdmin || ['owner', 'admin'].includes(currentWorkspace?.role)) ? [{ name: 'Activity', href: '/activity', icon: History }] : []),
    ...((!user?.isSuperAdmin && ['owner', 'admin'].includes(currentWorkspace?.role)) ? [{ name: 'Members', href: '/members', icon: Users }] : []),
    { name: 'Settings', href: '/settings', icon: Sliders },
    ...(user?.isSuperAdmin ? [{ name: 'SuperAdmin', href: '/admin', icon: Shield }] : []),
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col md:flex-row antialiased transition-colors duration-200">
      {/* Mobile Top Bar */}
      <div className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <Link to="/" className="flex items-center gap-2.5 min-h-[44px]">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold shadow-xs">
            <Layers className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-base text-slate-800 dark:text-slate-100 tracking-tight">
            TaskFlow
          </span>
        </Link>
        <div className="flex items-center gap-1.5">
          {!isDesktop && <HelpButton />}
          {!isDesktop && <TutorialButton />}
          {user && !isDesktop && <NotificationBell />}
          <button
            onClick={toggleTheme}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Desktop & Mobile Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-30 h-screen w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-200 ease-in-out md:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-sm shadow-indigo-200 dark:shadow-none">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-extrabold text-slate-900 dark:text-slate-100 tracking-tight text-lg leading-tight">
                TaskFlow
              </h1>
              <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-1.5 py-0.5 rounded">
                MERN Platform
              </span>
            </div>
          </Link>
        </div>

        {/* Real Workspace Switcher */}
        <div className="p-3.5 border-b border-slate-100 dark:border-slate-800" ref={workspaceRef}>
          <label className="text-[10px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider block mb-1 px-1">
            Current Workspace
          </label>
          <div className="relative">
            <button
              data-tour="workspace"
              onClick={() => setWorkspaceDropdownOpen(!workspaceDropdownOpen)}
              className="w-full flex items-center justify-between p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/60 hover:bg-slate-100/80 dark:hover:bg-slate-800 cursor-pointer transition-colors text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              <div className="flex items-center gap-2 truncate">
                <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0 shadow-2xs">
                  {currentWorkspace?.name ? currentWorkspace.name.charAt(0).toUpperCase() : 'W'}
                </div>
                <span className="truncate font-bold">
                  {currentWorkspace?.name || 'Select Workspace'}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>

            {workspaceDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-1.5 z-50 text-xs animate-in fade-in slide-in-from-top-1 duration-100 max-h-64 overflow-y-auto">
                <div className="px-2 py-1 font-bold text-slate-400 dark:text-slate-500 uppercase text-[10px]">
                  Your Workspaces
                </div>

                {workspaces.map((ws) => {
                  const isSelected = ws._id === currentWorkspace?._id;
                  return (
                    <div
                      key={ws._id}
                      onClick={() => {
                        switchWorkspace(ws);
                        setWorkspaceDropdownOpen(false);
                      }}
                      className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <div
                          className={`w-5 h-5 rounded-md text-[10px] font-bold flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {ws.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="truncate">
                          <span className="truncate block font-semibold">{ws.name}</span>
                          {ws.ownerId?.name && (
                            <span className="text-[10px] text-slate-400 dark:text-slate-500 block truncate">
                              Owner: {ws.ownerId.name}
                            </span>
                          )}
                        </div>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />}
                    </div>
                  );
                })}

                <div className="border-t border-slate-100 dark:border-slate-800 mt-1.5 pt-1.5 space-y-1">
                  {canCreateWorkspace && (
                    <button
                      onClick={() => {
                        setIsNewWsModalOpen(true);
                        setWorkspaceDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2 p-2 rounded-xl text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 font-semibold transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Create New Workspace
                    </button>
                  )}
                  {user?.accountType === 'member' && (
                    <div className="px-2 py-1.5 text-[10px] text-slate-400 dark:text-slate-500 leading-tight">
                      Team Member accounts join workspaces via owner invitations.
                    </div>
                  )}
                  <Link
                    to="/settings"
                    onClick={() => setWorkspaceDropdownOpen(false)}
                    className="flex items-center gap-2 p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium transition-colors"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    {user?.isSuperAdmin ? 'Workspace Audit & Members' : 'Workspace Settings'}
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-3 py-1">
            Main Navigation
          </div>
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <NavLink
                key={item.name}
                to={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 min-h-[44px] rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-xs shadow-indigo-300 dark:shadow-none'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <item.icon
                  className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500'}`}
                />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        {user && !user.isSuperAdmin && <div className="px-3 pb-2"><FeedbackButton onNavigate={() => setMobileMenuOpen(false)} /></div>}

        {/* User Session Footer Card */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60">
          {user ? (
            <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 shadow-2xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <Avatar name={user.name} size="sm" />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate leading-tight">
                      {user.name}
                    </p>
                    <span className="px-1.5 py-0.2 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-[9px] font-black shrink-0">
                      ⭐ {user.points ?? 100}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 dark:text-slate-400 truncate">
                    {user.email}
                  </p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                title="Sign Out"
                aria-label="Sign out"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-1.5">
              <Link to="/login" className="block">
                <Button variant="outline" size="sm" className="w-full" leftIcon={LogIn}>
                  Sign In
                </Button>
              </Link>
              <Link to="/register" className="block">
                <Button variant="primary" size="sm" className="w-full" leftIcon={UserPlus}>
                  Create Account
                </Button>
              </Link>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0 bg-slate-50 dark:bg-slate-950 transition-colors">
        {/* Top Header Bar */}
        <header className="hidden md:flex h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-8 items-center justify-between sticky top-0 z-20 transition-colors">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsGlobalSearchOpen(true)}
              className="relative w-80 flex items-center justify-between pl-9 pr-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700/80 text-xs bg-slate-50/70 dark:bg-slate-800/60 hover:bg-slate-100/80 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-all cursor-pointer text-left shadow-2xs"
            >
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <span>Search projects, tasks, members...</span>
              <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-md shadow-2xs">
                ⌘K
              </kbd>
            </button>

            {currentWorkspace && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 text-xs font-semibold border border-indigo-100 dark:border-indigo-900/60">
                <Building2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                {currentWorkspace.name}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600 dark:text-slate-300" />}
            </button>

            {isDesktop && <HelpButton />}

            {isDesktop && <TutorialButton />}
            <WelcomeTourPrompt />

            {user && isDesktop && <NotificationBell />}

            <div className="h-6 w-px bg-slate-200 dark:bg-slate-800"></div>

            {user ? (
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Avatar name={user.name} size="sm" />
                  <div className="text-left hidden lg:block">
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-200 leading-tight">
                      {user.name}
                    </p>
                    <p className="text-[10px] text-slate-400 capitalize">
                      {currentWorkspace?.role || (user.accountType === 'member' ? 'Member' : 'Owner')}
                    </p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-100 dark:border-slate-800 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-100">
                    <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{user.name}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                    </div>

                    <div className="py-1">
                      <Link
                        to="/settings"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        Workspace Settings
                      </Link>
                      <Link
                        to="/projects"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        <FolderKanban className="w-3.5 h-3.5 text-slate-400" />
                        Projects
                      </Link>
                    </div>

                    <div className="border-t border-slate-100 dark:border-slate-800 pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 transition-colors text-left font-medium cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </header>

        {/* SuperAdmin Invisible Observation Mode Banner */}
        {user?.isSuperAdmin && currentWorkspace && (
          <div className="bg-gradient-to-r from-amber-500/10 via-amber-400/5 to-transparent border-b border-amber-200/60 px-4 sm:px-8 py-2 text-xs font-semibold text-amber-900 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <span>
                <strong>Super Admin Observation Mode:</strong> Reviewing workspace &quot;{currentWorkspace.name}&quot;
                {currentWorkspace.ownerId?.name ? ` (Owner: ${currentWorkspace.ownerId.name})` : ''}. All modifications disabled.
              </span>
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-200/60 text-amber-900 border border-amber-300">
              Invisible Observer
            </span>
          </div>
        )}

        <VerifyEmailBanner />

        {/* Main Content Body */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto">
          <LazyBoundary><Outlet /></LazyBoundary>
        </main>
      </div>

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="md:hidden fixed inset-0 bg-slate-900/40 z-20 backdrop-blur-2xs"
        />
      )}

      {/* Create New Workspace Modal */}
      <Modal
        isOpen={isNewWsModalOpen}
        onClose={() => setIsNewWsModalOpen(false)}
        title="Create New Workspace"
        description="A workspace separates projects, tasks, and team members."
        footer={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsNewWsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={isCreatingWs}
              disabled={!canCreateWorkspace}
              onClick={handleCreateWorkspace}
            >
              Create Workspace
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreateWorkspace} className="space-y-4">
          {!canCreateWorkspace && (
            <div className="text-xs text-amber-800 bg-amber-50 p-3 rounded-xl border border-amber-200">
              ⚡ <strong>Plan Limit:</strong> Each user can create at most 1 workspace. You are currently the owner of an existing workspace.
            </div>
          )}
          {wsError && (
            <p className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
              {wsError}
            </p>
          )}
          <Input
            label="Workspace Name"
            placeholder="e.g. Apex Marketing, Engineering Core"
            value={wsName}
            onChange={(e) => setWsName(e.target.value)}
            required
          />
          <div>
            <label className="block text-xs font-semibold text-slate-700 tracking-wide mb-1.5">
              Description (Optional)
            </label>
            <textarea
              rows={3}
              placeholder="Briefly describe what this workspace is dedicated to..."
              value={wsDescription}
              onChange={(e) => setWsDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 placeholder-slate-400"
            />
          </div>
        </form>
      </Modal>

      {/* Global Command Search Modal (Milestone 9) */}
      <GlobalSearchModal
        isOpen={isGlobalSearchOpen}
        onClose={() => setIsGlobalSearchOpen(false)}
      />
    </div>
  );
}
