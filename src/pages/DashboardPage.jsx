import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';
import {
  Activity,
  CheckCircle2,
  AlertCircle,
  FolderKanban,
  CheckSquare,
  Users,
  Plus,
  Clock,
  ArrowRight,
  TrendingUp,
  Sparkles,
  Calendar,
  Layers,
  RefreshCw,
  AlertTriangle,
  Star,
  Award,
  Flame,
  Zap,
  Code2,
  Edit3,
  Globe,
  Mail,
  ExternalLink,
  Shield,
  HelpCircle,
  Kanban,
  Check,
  BellRing,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '../components/common/BrandIcons';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useWorkspace } from '../context/WorkspaceContext';
import { useTheme } from '../context/ThemeContext';
import { Button, Badge, Skeleton, EmptyState, Avatar, Modal, Input } from '../components/ui';
import SEO from '../components/common/SEO';
import NotificationModal from '../components/notifications/NotificationModal';
import OnboardingChecklist from '../components/help/OnboardingChecklist';
import InfoTip from '../components/ui/InfoTip';
import { HELP_TIPS, statusLabel, priorityLabel, DASH_TEXT as DT } from '../content/labels';
import TodayPanel from '../components/dashboard/TodayPanel';
import { dueText } from '../utils/todayFocus';
import HowToUseTab from '../components/help/HowToUseTab';
import { useMyJobs } from '../hooks/useMyJobs';

const STATUS_COLORS = {
  todo: '#94a3b8',
  'in-progress': '#6366f1',
  'in-review': '#f59e0b',
  done: '#10b981',
};

const PRIORITY_COLORS = {
  low: '#94a3b8',
  medium: '#3b82f6',
  high: '#f59e0b',
  urgent: '#f43f5e',
};

export default function DashboardPage() {
  const { user } = useAuth();
  const { currentWorkspace } = useWorkspace();
  const { isDark } = useTheme();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const now = useMemo(() => new Date(), []);
  const [showMore, setShowMore] = useState(() => {
    try { return localStorage.getItem('taskflow_dashboard_more') === '1'; } catch { return false; }
  });
  const toggleMore = () => {
    const next = !showMore;
    setShowMore(next);
    try { localStorage.setItem('taskflow_dashboard_more', next ? '1' : '0'); } catch { /* optional */ }
  };

  // Developer Profile State (SuperAdmin Only)
  const [devProfile, setDevProfile] = useState(null);
  const [isDevModalOpen, setIsDevModalOpen] = useState(false);
  const [savingDevProfile, setSavingDevProfile] = useState(false);
  const [devSuccessMsg, setDevSuccessMsg] = useState('');
  const [devFormData, setDevFormData] = useState({
    name: 'Sufian',
    title: 'Full-Stack MERN & AI Systems Architect',
    bio: '',
    skills: '',
    github: '',
    linkedin: '',
    portfolio: '',
    email: '',
    availability: '',
    location: '',
  });

  const fetchDevProfile = useCallback(async () => {
    try {
      const res = await api.get('/developer/profile');
      const profile = res.data.data.profile;
      setDevProfile(profile);
      setDevFormData({
        name: profile.name || '',
        title: profile.title || '',
        bio: profile.bio || '',
        skills: Array.isArray(profile.skills) ? profile.skills.join(', ') : profile.skills || '',
        github: profile.github || '',
        linkedin: profile.linkedin || '',
        portfolio: profile.portfolio || '',
        email: profile.email || '',
        availability: profile.availability || '',
        location: profile.location || '',
      });
    } catch (err) {
      console.warn('Developer profile fetch skipped or not initialized:', err.message);
    }
  }, []);

  useEffect(() => {
    if (user?.isSuperAdmin) {
      fetchDevProfile();
    }
  }, [user?.isSuperAdmin, fetchDevProfile]);

  const handleSaveDevProfile = async (e) => {
    if (e) e.preventDefault();
    setSavingDevProfile(true);
    setDevSuccessMsg('');
    try {
      const skillsArray = devFormData.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        ...devFormData,
        skills: skillsArray,
      };

      const res = await api.put('/developer/profile', payload);
      setDevProfile(res.data.data.profile);
      setDevSuccessMsg('Developer profile updated successfully! Changes now show on Homepage & About.');
      setTimeout(() => {
        setIsDevModalOpen(false);
        setDevSuccessMsg('');
      }, 1500);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update developer profile');
      console.error('Failed to update developer profile:', err);
    } finally {
      setSavingDevProfile(false);
    }
  };

  const fetchDashboardData = useCallback(async () => {
    if (!currentWorkspace?._id) {
      setData(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await api.get(`/workspaces/${currentWorkspace._id}/dashboard`);
      setData(res.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to load dashboard analytics'
      );
    } finally {
      setLoading(false);
    }
  }, [currentWorkspace?._id]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Tabs: "Overview" (the charts) and "How to use" (personal guide). New people with no tasks yet see the
  // guide first; everybody else sees it as the last tab. ?tab=howto opens it directly.
  const [searchParams, setSearchParams] = useSearchParams();
  const [chosenTab, setChosenTab] = useState(null);
  const { jobs } = useMyJobs();
  const isNewHere = Boolean(data) && !user?.isSuperAdmin && (data?.stats?.tasks?.total || 0) === 0;
  const activeTab = chosenTab || (searchParams.get('tab') === 'howto' ? 'howto' : isNewHere ? 'howto' : 'overview');
  const selectTab = (id) => {
    setChosenTab(id);
    if (searchParams.get('tab')) setSearchParams({}, { replace: true });
  };
  const tabs = isNewHere
    ? [{ id: 'howto', label: 'How to use' }, { id: 'overview', label: 'Overview' }]
    : [{ id: 'overview', label: 'Overview' }, { id: 'howto', label: 'How to use' }];

  if (!currentWorkspace && !loading) {
    return (
      <div className="py-12 max-w-lg mx-auto">
        <SEO title="Dashboard | TaskFlow" />
        <EmptyState
          icon={FolderKanban}
          title="No Workspace Selected"
          description={
            user?.accountType === 'member'
              ? 'You are signed in as a Team Member. Once a Workspace Owner invites you to a workspace, your projects and tasks will appear here.'
              : 'Select an existing workspace from the dropdown or create a new workspace to view your real-time analytics.'
          }
        />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <SEO title="Dashboard | TaskFlow" />
        <Skeleton className="h-44 w-full rounded-3xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80 rounded-3xl" />
          <Skeleton className="h-80 rounded-3xl" />
        </div>
      </div>
    );
  }

  const { stats, projectProgress = [], upcomingDeadlines = [], myAssignedTasks = [], recentActivities = [] } =
    data || {};

  // Data for Status Donut Chart
  const statusChartData = [
    { name: statusLabel('todo'), value: stats?.tasks?.todo || 0, color: STATUS_COLORS.todo },
    {
      name: 'In Progress',
      value: stats?.tasks?.inProgress || 0,
      color: STATUS_COLORS['in-progress'],
    },
    {
      name: 'Waiting for review',
      value: stats?.tasks?.inReview || 0,
      color: STATUS_COLORS['in-review'],
    },
    { name: 'Done', value: stats?.tasks?.done || 0, color: STATUS_COLORS.done },
  ].filter((item) => item.value > 0);

  // Data for Priority Bar Chart
  const priorityChartData = [
    { name: 'Low', count: stats?.priorityCounts?.low || 0, fill: PRIORITY_COLORS.low },
    {
      name: 'Medium',
      count: stats?.priorityCounts?.medium || 0,
      fill: PRIORITY_COLORS.medium,
    },
    {
      name: 'High',
      count: stats?.priorityCounts?.high || 0,
      fill: PRIORITY_COLORS.high,
    },
    {
      name: 'Urgent',
      count: stats?.priorityCounts?.urgent || 0,
      fill: PRIORITY_COLORS.urgent,
    },
  ];

  // Dynamic Greeting based on local time
  const hour = new Date().getHours();
  const greeting =
    hour < 12
      ? { text: 'Good morning', emoji: '🌅' }
      : hour < 18
      ? { text: 'Good afternoon', emoji: '☀️' }
      : { text: 'Good evening', emoji: '🌙' };

  // Gamification Points Calculation
  const points = user?.points ?? 100;
  let tierName = 'Bronze Member';
  let tierBadge = 'bg-amber-500/20 text-amber-200 border-amber-400/30';
  let nextTierGoal = 150;
  let prevTierBase = 0;
  if (points >= 500) {
    tierName = 'Diamond Legend';
    tierBadge = 'bg-cyan-500/20 text-cyan-200 border-cyan-400/30';
    nextTierGoal = 1000;
    prevTierBase = 500;
  } else if (points >= 300) {
    tierName = 'Gold Master';
    tierBadge = 'bg-amber-400/20 text-amber-100 border-amber-300/40';
    nextTierGoal = 500;
    prevTierBase = 300;
  } else if (points >= 150) {
    tierName = 'Silver Contributor';
    tierBadge = 'bg-slate-200/20 text-slate-100 border-slate-300/30 dark:bg-slate-700/20 dark:border-slate-700/30';
    nextTierGoal = 300;
    prevTierBase = 150;
  }
  const tierProgress = Math.min(
    100,
    Math.max(
      0,
      Math.round(((points - prevTierBase) / (nextTierGoal - prevTierBase)) * 100)
    )
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <SEO
        title="Dashboard | TaskFlow"
        description="See what needs you today, what is late, your projects and your points."
      />

      {/* Welcome & Gamification Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-indigo-700 via-indigo-800 to-purple-800 rounded-3xl p-4 sm:p-8 text-white shadow-xl shadow-indigo-200/50 dark:shadow-none">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-0 right-1/4 w-40 h-40 bg-indigo-400/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold backdrop-blur-md border border-white/15">
              <span>{greeting.emoji}</span>
              <span>{greeting.text}, {user?.name}!</span>
              <span className="text-white/40">•</span>
              <span className="text-indigo-200">{currentWorkspace?.name}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {DT.title}
            </h1>
            <p className="hidden sm:block text-indigo-100/90 text-sm leading-relaxed">
              {DT.intro}
            </p>

            {/* Quick Actions Dock for Non-Technical Users */}
            {/* On a phone the big button in "What needs you now" is the next step, so this row waits for wider screens */}
            <div className="hidden sm:flex flex-wrap items-center gap-2.5 pt-2">
              <Link to="/tasks">
                <button className="px-3.5 py-1.5 min-h-[44px] rounded-xl bg-white text-indigo-700 text-xs font-bold hover:bg-indigo-50 transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer dark:bg-slate-900 dark:text-indigo-300 dark:hover:bg-indigo-950/40">
                  <Kanban className="w-3.5 h-3.5" />
                  {DT.openTasks}
                </button>
              </Link>
              <Link to="/projects">
                <button className="px-3.5 py-1.5 min-h-[44px] rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold border border-white/20 transition-colors flex items-center gap-1.5 cursor-pointer">
                  <FolderKanban className="w-3.5 h-3.5" />
                  {DT.seeProjects}
                </button>
              </Link>
              <button
                onClick={() => setIsNotificationModalOpen(true)}
                className="px-3.5 py-1.5 min-h-[44px] rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold border border-white/20 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <BellRing className="w-3.5 h-3.5" />
                {DT.notices}
              </button>
              {['owner', 'admin'].includes(currentWorkspace?.role) && !user?.isSuperAdmin && (
                <Link to="/members">
                  <button className="px-3.5 py-1.5 min-h-[44px] rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold border border-white/20 transition-colors flex items-center gap-1.5 cursor-pointer">
                    <Users className="w-3.5 h-3.5" />
                    {DT.people}
                  </button>
                </Link>
              )}
            </div>
          </div>

          {/* Gamification Points & Tier Showcase Card */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 min-w-[280px] shadow-lg">
            {user?.isSuperAdmin ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/30 text-amber-300 flex items-center justify-center font-bold">
                      <Shield className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-sm font-black text-white block">
                        Platform Observer
                      </span>
                      <span className="text-[10px] font-bold text-amber-200">
                        Owner: {currentWorkspace?.ownerId?.name || 'Workspace Lead'}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border border-amber-300/40 bg-amber-400/20 text-amber-200">
                    Look only
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-black/25 text-[11px] text-indigo-100 space-y-1">
                  <div className="flex justify-between font-semibold">
                    <span>Projects running:</span>
                    <span className="text-white font-bold">{stats?.projects?.active || 0} / 2</span>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <span>All tasks:</span>
                    <span className="text-white font-bold">{stats?.tasks?.total || 0}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-white/10 text-[11px]">
                  <span className="text-indigo-200 text-[10px]">
                    Centralized platform oversight
                  </span>
                  <Link to="/admin" className="text-amber-300 font-bold hover:underline flex items-center gap-1">
                    All Workspaces &rarr;
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-400 to-amber-600 text-white flex items-center justify-center shadow-md shadow-amber-500/20">
                      <Star className="w-5 h-5 fill-white" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xl font-black text-white tracking-tight">
                          {points}
                        </span>
                        <span className="text-xs font-bold text-amber-300">Pts</span>
                        <InfoTip text={HELP_TIPS.points} label="What are points?" className="[&_button]:text-amber-200" />
                      </div>
                      <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${tierBadge}`}>
                        {tierName}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] font-semibold text-indigo-200 uppercase tracking-wider block">
                      Next Tier
                    </span>
                    <span className="text-xs font-bold text-white">
                      {nextTierGoal} Pts
                    </span>
                  </div>
                </div>

                {/* Progress Bar to next Tier */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-medium text-indigo-200">
                    <span>Tier Progress</span>
                    <span>{tierProgress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-black/25 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-300 transition-all duration-500"
                      style={{ width: `${tierProgress}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-white/10 text-[11px]">
                  <span className="text-indigo-200 text-[10px]">
                    +15 points when work is approved • -10 points when it is late
                  </span>
                  <Link to="/tasks" className="text-amber-300 font-bold hover:underline flex items-center gap-1">
                    Tasks &rarr;
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* SuperAdmin Developer Profile Management Section */}
      {user?.isSuperAdmin && (
        <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/30 rounded-3xl p-6 sm:p-7 text-white shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-600/60 border border-indigo-400/30 text-white flex items-center justify-center font-bold">
                <Code2 className="w-5 h-5 text-indigo-300" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-extrabold tracking-tight">
                    Developer Profile & Public Spotlight
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-amber-400/20 text-amber-200 border border-amber-300/30">
                    SuperAdmin Only
                  </span>
                </div>
                <p className="text-xs text-indigo-200/80 mt-0.5">
                  Manage your personal developer bio, skills, and portfolio links displayed on the Homepage and About page.
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsDevModalOpen(true)}
              leftIcon={Edit3}
              className="bg-white/10 hover:bg-white/20 text-white border-white/20"
            >
              Edit Developer Profile
            </Button>
          </div>

          {devProfile && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1 text-xs">
              <div className="space-y-1">
                <span className="text-indigo-300 font-semibold block text-[11px] uppercase tracking-wider">
                  Lead Developer
                </span>
                <p className="text-sm font-bold text-white">{devProfile.name}</p>
                <p className="text-indigo-200 text-xs">{devProfile.title}</p>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[10px] font-semibold">
                  ● {devProfile.availability}
                </span>
              </div>

              <div className="space-y-1 md:col-span-2">
                <span className="text-indigo-300 font-semibold block text-[11px] uppercase tracking-wider">
                  Featured Core Competencies & Skills
                </span>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(devProfile.skills || []).map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-lg bg-white/10 border border-white/15 text-[11px] text-white font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-4 pt-3 text-[11px] text-indigo-200">
                  {devProfile.github && (
                    <a
                      href={devProfile.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white flex items-center gap-1 transition-colors"
                    >
                      <GithubIcon className="w-3.5 h-3.5" />
                      <span>GitHub</span>
                    </a>
                  )}
                  {devProfile.linkedin && (
                    <a
                      href={devProfile.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white flex items-center gap-1 transition-colors"
                    >
                      <LinkedinIcon className="w-3.5 h-3.5" />
                      <span>LinkedIn</span>
                    </a>
                  )}
                  {devProfile.portfolio && (
                    <a
                      href={devProfile.portfolio}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white flex items-center gap-1 transition-colors"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>Portfolio</span>
                    </a>
                  )}
                  {devProfile.email && (
                    <a
                      href={`mailto:${devProfile.email}`}
                      className="hover:text-white flex items-center gap-1 transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>{devProfile.email}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Edit Developer Profile Modal */}
      <Modal
        isOpen={isDevModalOpen}
        onClose={() => setIsDevModalOpen(false)}
        title="Edit Developer Spotlight"
        description="Changes saved here will immediately appear in the Developer sections of the Homepage and About page."
        footer={
          <div className="flex items-center justify-between w-full">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Only visible to SuperAdmin
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsDevModalOpen(false)}
                disabled={savingDevProfile}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleSaveDevProfile}
                isLoading={savingDevProfile}
              >
                Save Changes
              </Button>
            </div>
          </div>
        }
      >
        <form onSubmit={handleSaveDevProfile} className="space-y-4">
          {devSuccessMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300">
              {devSuccessMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Developer Name"
              value={devFormData.name}
              onChange={(e) =>
                setDevFormData({ ...devFormData, name: e.target.value })
              }
              placeholder="e.g. Sufian"
              required
            />
            <Input
              label="Title / Role"
              value={devFormData.title}
              onChange={(e) =>
                setDevFormData({ ...devFormData, title: e.target.value })
              }
              placeholder="e.g. Full-Stack MERN & AI Systems Architect"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Bio / Summary
            </label>
            <textarea
              rows={3}
              value={devFormData.bio}
              onChange={(e) =>
                setDevFormData({ ...devFormData, bio: e.target.value })
              }
              placeholder="Write your professional bio..."
              className="w-full text-xs font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-xl p-3 focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all resize-none"
            />
          </div>

          <Input
            label="Key Skills (comma-separated)"
            value={devFormData.skills}
            onChange={(e) =>
              setDevFormData({ ...devFormData, skills: e.target.value })
            }
            placeholder="React 19, Node.js, Express v5, MongoDB Atlas, Socket.IO, Tailwind CSS v4"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="GitHub URL"
              value={devFormData.github}
              onChange={(e) =>
                setDevFormData({ ...devFormData, github: e.target.value })
              }
              placeholder="https://github.com/your-username"
            />
            <Input
              label="LinkedIn URL"
              value={devFormData.linkedin}
              onChange={(e) =>
                setDevFormData({ ...devFormData, linkedin: e.target.value })
              }
              placeholder="https://linkedin.com/in/your-profile"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Portfolio Website"
              value={devFormData.portfolio}
              onChange={(e) =>
                setDevFormData({ ...devFormData, portfolio: e.target.value })
              }
              placeholder="https://yourportfolio.dev"
            />
            <Input
              label="Contact Email"
              value={devFormData.email}
              onChange={(e) =>
                setDevFormData({ ...devFormData, email: e.target.value })
              }
              placeholder="developer@example.com"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Availability Status"
              value={devFormData.availability}
              onChange={(e) =>
                setDevFormData({ ...devFormData, availability: e.target.value })
              }
              placeholder="e.g. Available for High-Impact Projects"
            />
            <Input
              label="Location"
              value={devFormData.location}
              onChange={(e) =>
                setDevFormData({ ...devFormData, location: e.target.value })
              }
              placeholder="e.g. Global / Remote"
            />
          </div>
        </form>
      </Modal>

      {/* Dashboard tabs */}
      <div role="tablist" aria-label="Dashboard sections" className="flex gap-2 border-b border-slate-200 dark:border-slate-700">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`dash-tab-${t.id}`}
            aria-selected={activeTab === t.id}
            aria-controls={`dash-panel-${t.id}`}
            onClick={() => selectTab(t.id)}
            className={`min-h-[44px] px-4 text-sm font-bold -mb-px border-b-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-t-lg ${
              activeTab === t.id
                ? 'border-indigo-600 text-indigo-700 dark:text-indigo-300'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'howto' ? (
        <div role="tabpanel" id="dash-panel-howto" aria-labelledby="dash-tab-howto">
          <HowToUseTab user={user} jobs={jobs} stats={data?.stats} />
        </div>
      ) : (
      <div role="tabpanel" id="dash-panel-overview" aria-labelledby="dash-tab-overview" className="space-y-8">
        {!user?.isSuperAdmin && (
          <TodayPanel name={user?.name} greeting={greeting.text} tasks={myAssignedTasks} stats={stats} isLead={jobs.some((j) => ['owner', 'admin', 'supervisor'].includes(j))} now={now} />
        )}
        <OnboardingChecklist user={user} role={currentWorkspace?.role} stats={data?.stats} myTasks={data?.myAssignedTasks} />
      {/* Error alert if any */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Metrics Row (Real Database Calculations) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: DT.metricRunning,
            value: `${stats?.projects?.active || 0}`,
            subtext: `${stats?.projects?.total || 0} in all. Up to 2 can run at once.`,
            icon: FolderKanban,
            color: 'text-indigo-600 dark:text-indigo-400',
            bg: 'bg-indigo-50 dark:bg-indigo-950/50',
          },
          {
            title: DT.metricWorking,
            value: `${stats?.tasks?.inProgress || 0}`,
            subtext: `${stats?.tasks?.todo || 0} waiting to be started`,
            icon: CheckSquare,
            color: 'text-amber-600 dark:text-amber-400',
            bg: 'bg-amber-50 dark:bg-amber-950/50',
          },
          {
            title: DT.metricFinished,
            value: `${stats?.tasks?.completionRate || 0}%`,
            subtext: `${stats?.tasks?.done || 0} of ${stats?.tasks?.total || 0} tasks are done`,
            icon: CheckCircle2,
            color: 'text-emerald-600 dark:text-emerald-400',
            bg: 'bg-emerald-50 dark:bg-emerald-950/50',
          },
          {
            title: DT.metricLate,
            value: `${stats?.tasks?.overdue || 0}`,
            subtext: stats?.tasks?.overdue > 0 ? 'Please look at these soon' : 'Nothing is late',
            icon: AlertTriangle,
            color: stats?.tasks?.overdue > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400',
            bg: stats?.tasks?.overdue > 0 ? 'bg-rose-50 dark:bg-rose-950/50' : 'bg-slate-100 dark:bg-slate-800',
          },
        ].map((stat, i) => (
          <div
            key={i}
            className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-2xs hover:shadow-xs transition-all flex items-start justify-between"
          >
            <div>
              <p className="text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                {stat.title}
              </p>
              <h3 className="text-xl font-black text-slate-900 dark:text-slate-100 mt-1 tracking-tight">
                {stat.value}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{stat.subtext}</p>
            </div>
            <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
              <stat.icon className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>

      {/* My Assigned Tasks & Upcoming Deadlines Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Action Items (Assigned to Me) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-2xs space-y-4 transition-colors">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {DT.myTasks} ({myAssignedTasks.length})
              </h3>
            </div>
            <Link
              to="/tasks"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              {DT.seeAll}
            </Link>
          </div>

          <div className="space-y-2.5">
            {myAssignedTasks.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <p className="text-sm text-slate-600 dark:text-slate-300">Nothing is assigned to you right now.</p>
                <Link
                  to="/tasks"
                  className="inline-flex items-center min-h-[44px] px-4 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                >
                  Open the Tasks board
                </Link>
              </div>
            ) : (
              myAssignedTasks.map((task) => (
                <Link
                  key={task._id}
                  to={`/tasks?taskId=${task._id}`}
                  className="flex items-center justify-between p-3 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/80 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 hover:border-indigo-100 dark:hover:border-indigo-800 transition-all text-xs"
                >
                  <div className="space-y-1 min-w-0 mr-3">
                    <p className="font-bold text-slate-800 dark:text-slate-200 truncate">
                      {task.title}
                    </p>
                    {task.projectId?.name && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{
                            backgroundColor: task.projectId.color || '#6366f1',
                          }}
                        />
                        {task.projectId.name}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant={task.priority} size="sm">
                      {priorityLabel(task.priority)}
                    </Badge>
                    <Badge variant={task.status} size="sm">
                      {statusLabel(task.status)}
                    </Badge>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Upcoming Deadlines (Next 7 Days) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-2xs space-y-4 transition-colors">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {DT.comingUp}
              </h3>
            </div>
            <span className="text-xs font-bold text-slate-400 dark:text-slate-400">
              {DT.comingUpCount(upcomingDeadlines.length)}
            </span>
          </div>

          <div className="space-y-2.5">
            {upcomingDeadlines.length === 0 ? (
              <div className="py-8 text-center text-slate-400 dark:text-slate-400 text-xs">
                {DT.comingUpEmpty}
              </div>
            ) : (
              upcomingDeadlines.map((task) => (
                <div
                  key={task._id}
                  className="flex items-center justify-between p-3 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/80 text-xs"
                >
                  <div className="min-w-0 mr-3">
                    <p className="font-bold text-slate-800 dark:text-slate-200 truncate">
                      {task.title}
                    </p>
                    <p className="text-[11px] text-slate-400 dark:text-slate-400 mt-0.5">
                      {DT.due}:{' '}
                      <strong className="text-slate-700 dark:text-slate-300">
                        {dueText(task.dueDate)}
                      </strong>
                    </p>
                  </div>
                  <Badge variant={task.priority} size="sm">
                    {priorityLabel(task.priority)}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Charts and project progress: one step away, so the first screen stays calm */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={toggleMore}
            aria-expanded={showMore}
            aria-controls="dash-more"
            className="min-h-[48px] px-5 rounded-xl border border-slate-300 dark:border-slate-600 text-sm font-bold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            {showMore ? DT.moreHide : DT.moreShow}
          </button>
          <p className="text-xs text-slate-500 dark:text-slate-400">{DT.moreHelp}</p>
        </div>
        {showMore && (
          <div id="dash-more" className="space-y-8">
      {/* Analytics Visual Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Task Status Distribution */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-2xs space-y-4 transition-colors">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                How the tasks are going
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-400 mt-0.5">
                Workload allocation across 4 pipeline columns
              </p>
            </div>
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-1 rounded-full border border-indigo-100 dark:border-indigo-900/60">
              {stats?.tasks?.total || 0} Tasks
            </span>
          </div>

          <div className="h-64 flex items-center justify-center">
            {statusChartData.length === 0 ? (
              <div className="text-center text-slate-400 dark:text-slate-400 text-xs">
                No tasks available to chart yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {statusChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#0f172a' : '#1e293b',
                      borderRadius: '12px',
                      border: 'none',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    formatter={(val) => (
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                        {val}
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 2: Task Priority Breakdown */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-2xs space-y-4 transition-colors">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                How urgent the tasks are
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-400 mt-0.5">
                How urgent the open tasks are
              </p>
            </div>
            <span className="text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2.5 py-1 rounded-full border border-rose-100 dark:border-rose-900/60">
              {stats?.priorityCounts?.urgent || 0} Urgent
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityChartData}>
                <XAxis
                  dataKey="name"
                  stroke={isDark ? '#64748b' : '#94a3b8'}
                  fontSize={11}
                  tickLine={false}
                />
                <YAxis
                  stroke={isDark ? '#64748b' : '#94a3b8'}
                  fontSize={11}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#0f172a' : '#1e293b',
                    borderRadius: '12px',
                    border: 'none',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {priorityChartData.map((entry, index) => (
                    <Cell key={`bar-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Project Progress Comparison */}
      {projectProgress.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-2xs space-y-4 transition-colors">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                How far each project has got
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-400 mt-0.5">
                Real-time progress calculated from completed vs total tasks
              </p>
            </div>
            <Link to="/projects">
              <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                View all projects &rarr;
              </span>
            </Link>
          </div>

          <div className="space-y-3.5">
            {projectProgress.map((p) => (
              <div key={p._id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: p.color }}
                    />
                    <Link
                      to={`/projects/${p._id}`}
                      className="text-slate-800 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                    >
                      {p.name}
                    </Link>
                  </div>
                  <span className="text-slate-500 dark:text-slate-400">
                    {p.completedTasks}/{p.totalTasks} tasks ({p.progress}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${p.progress}%`,
                      backgroundColor: p.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

          </div>
        )}
      </div>

      </div>
      )}

      {/* Notification Center Modal */}
      <NotificationModal
        isOpen={isNotificationModalOpen}
        onClose={() => setIsNotificationModalOpen(false)}
      />
    </div>
  );
}
