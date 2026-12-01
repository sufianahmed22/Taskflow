import React, { useState, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useWorkspace } from '../context/WorkspaceContext';
import SEO from '../components/common/SEO';
import GrowthTab from '../components/admin/GrowthTab';
import FeedbackList from '../components/feedback/FeedbackList';
import { Button, Badge, Avatar } from '../components/ui';
import {
  Shield,
  Users,
  Building,
  FolderKanban,
  CheckSquare,
  Star,
  Search,
  Clock,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';

export default function AdminOverviewPage() {
  const { user } = useAuth();
  const { switchWorkspace } = useWorkspace();
  const navigate = useNavigate();
  /** @type {[import('../types/adminOverview').AdminOverviewData | null, Function]} Answer of GET /admin/overview */
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('workspaces'); // 'workspaces' | 'projects' | 'users' | 'growth' | 'feedback'
  const [searchQuery, setSearchQuery] = useState('');

  // If user is not superadmin, redirect away
  if (user && !user.isSuperAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  const fetchOverview = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/admin/overview');
      setData(res.data.data);
    } catch (err) {
      console.error('Failed to fetch admin overview:', err);
      setError(
        err.response?.data?.message || 'Failed to load SuperAdmin overview'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const metrics = data?.metrics || {
    totalUsers: 0,
    totalWorkspaces: 0,
    totalProjects: 0,
    totalTasks: 0,
  };

  const filteredWorkspaces = (data?.workspaces || []).filter((ws) =>
    ws.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ws.ownerId?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ws.ownerId?.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredProjects = (data?.projects || []).filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.workspaceId?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.supervisorId?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredUsers = (data?.recentUsers || []).filter((u) =>
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <SEO
        title="SuperAdmin Platform Control"
        description="Global system administration, workspace quotas, project supervisors, and platform monitoring."
      />

      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-100">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight dark:text-slate-100">
                  SuperAdmin Platform Control
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-800">
                  God Mode
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5 dark:text-slate-400">
                Centralized platform visibility: workspace quotas, active projects, supervisors, and user point balances.
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={fetchOverview}
            isLoading={loading}
            leftIcon={RefreshCw}
          >
            Refresh Metrics
          </Button>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Top 4 Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow dark:bg-slate-900 dark:border-slate-800/80">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="text-xs font-bold uppercase tracking-wider">
                Total Users
              </span>
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center dark:bg-indigo-950/40 dark:text-indigo-400">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-800 tracking-tight dark:text-slate-100">
                {metrics.totalUsers}
              </span>
              <span className="text-[11px] font-semibold text-slate-400">
                registered
              </span>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow dark:bg-slate-900 dark:border-slate-800/80">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="text-xs font-bold uppercase tracking-wider">
                Workspaces
              </span>
              <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center dark:bg-purple-950/40 dark:text-purple-400">
                <Building className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-800 tracking-tight dark:text-slate-100">
                {metrics.totalWorkspaces}
              </span>
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                Max 1/User Enforced
              </span>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow dark:bg-slate-900 dark:border-slate-800/80">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="text-xs font-bold uppercase tracking-wider">
                Active Projects
              </span>
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center dark:bg-blue-950/40 dark:text-blue-400">
                <FolderKanban className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-800 tracking-tight dark:text-slate-100">
                {metrics.totalProjects}
              </span>
              <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                Max 2/WS Enforced
              </span>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow dark:bg-slate-900 dark:border-slate-800/80">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span className="text-xs font-bold uppercase tracking-wider">
                Total Tasks
              </span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center dark:bg-emerald-950/40 dark:text-emerald-400">
                <CheckSquare className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-800 tracking-tight dark:text-slate-100">
                {metrics.totalTasks}
              </span>
              <span className="text-[11px] font-semibold text-slate-400">
                tracked in system
              </span>
            </div>
          </div>
        </div>

        {/* Tab & Search Filter Navigation Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2 border-b border-slate-200 sm:border-none pb-2 sm:pb-0 dark:border-slate-800">
            <button
              onClick={() => setActiveTab('workspaces')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'workspaces'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
              }`}
            >
              Workspaces ({data?.workspaces?.length || 0})
            </button>
            <button
              onClick={() => setActiveTab('projects')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'projects'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
              }`}
            >
              Projects & Supervisors ({data?.projects?.length || 0})
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'users'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
              }`}
            >
              Users & Points ({data?.recentUsers?.length || 0})
            </button>
            <button
              onClick={() => setActiveTab('growth')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'growth'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
              }`}
            >
              Growth
            </button>
            <button
              onClick={() => setActiveTab('feedback')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'feedback'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
              }`}
            >
              Feedback
            </button>
          </div>

          <div className="relative min-w-[240px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={`Search ${activeTab}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs bg-white border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all dark:bg-slate-900 dark:border-slate-800"
            />
          </div>
        </div>

        {activeTab === 'growth' && <GrowthTab />}
        {activeTab === 'feedback' && <FeedbackList />}

        {/* Tab 1: Workspaces List */}
        {activeTab === 'workspaces' && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs dark:bg-slate-900 dark:border-slate-800">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider dark:bg-slate-800/60 dark:border-slate-800 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Workspace</th>
                    <th className="px-5 py-3">Owner</th>
                    <th className="px-5 py-3 text-center">Members</th>
                    <th className="px-5 py-3 text-center">Active Projects (Max 2)</th>
                    <th className="px-5 py-3">Created</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700 dark:divide-slate-800 dark:text-slate-300">
                  {filteredWorkspaces.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">
                        No workspaces found matching query
                      </td>
                    </tr>
                  ) : (
                    filteredWorkspaces.map((ws) => (
                      <tr key={ws._id} className="hover:bg-slate-50/70 transition-colors dark:hover:bg-slate-800/60">
                        <td className="px-5 py-3.5">
                          <div className="font-bold text-slate-800 dark:text-slate-100">{ws.name}</div>
                          <div className="text-[11px] text-slate-400">/{ws.slug}</div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <Avatar
                              name={ws.ownerId?.name || 'Owner'}
                              src={ws.ownerId?.avatar}
                              size="xs"
                            />
                            <div>
                              <div className="font-bold text-slate-800 dark:text-slate-100">
                                {ws.ownerId?.name || 'Unknown'}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {ws.ownerId?.email}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-bold text-[11px] dark:bg-indigo-950/40 dark:text-indigo-300">
                            {ws.membersCount} (Unlimited)
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md font-bold text-[11px] ${
                              ws.projectsCount >= 2
                                ? 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                            }`}
                          >
                            {ws.projectsCount} / 2 active
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-slate-400 text-[11px]">
                          {new Date(ws.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            onClick={() => {
                              switchWorkspace(ws);
                              navigate('/dashboard');
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-colors cursor-pointer dark:text-indigo-400 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/40"
                          >
                            <span>Inspect &rarr;</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Projects & Supervisors List */}
        {activeTab === 'projects' && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs dark:bg-slate-900 dark:border-slate-800">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider dark:bg-slate-800/60 dark:border-slate-800 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Project</th>
                    <th className="px-5 py-3">Workspace</th>
                    <th className="px-5 py-3">Designated Supervisor</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Created By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700 dark:divide-slate-800 dark:text-slate-300">
                  {filteredProjects.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">
                        No projects found matching query
                      </td>
                    </tr>
                  ) : (
                    filteredProjects.map((p) => (
                      <tr key={p._id} className="hover:bg-slate-50/70 transition-colors dark:hover:bg-slate-800/60">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-3 h-3 rounded-full shrink-0"
                              style={{ backgroundColor: p.color || '#6366f1' }}
                            />
                            <span className="font-bold text-slate-800 dark:text-slate-100">{p.name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600 font-semibold dark:text-slate-300">
                          {p.workspaceId?.name || '—'}
                        </td>
                        <td className="px-5 py-3.5">
                          {p.supervisorId ? (
                            <div className="flex items-center gap-2">
                              <Avatar
                                name={p.supervisorId.name}
                                src={p.supervisorId.avatar}
                                size="xs"
                              />
                              <div>
                                <div className="font-bold text-slate-800 dark:text-slate-100">
                                  {p.supervisorId.name}
                                </div>
                                <div className="text-[10px] text-slate-400">
                                  {p.supervisorId.email}
                                </div>
                              </div>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">None assigned</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              p.status === 'completed'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                                : 'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800'
                            }`}
                          >
                            {p.status || 'Active'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-slate-400 text-[11px]">
                          {p.createdBy?.name || '—'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Users & Points Balance List */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs dark:bg-slate-900 dark:border-slate-800">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider dark:bg-slate-800/60 dark:border-slate-800 dark:text-slate-400">
                  <tr>
                    <th className="px-5 py-3">User</th>
                    <th className="px-5 py-3">Points Balance</th>
                    <th className="px-5 py-3">Privileges</th>
                    <th className="px-5 py-3">Joined Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700 dark:divide-slate-800 dark:text-slate-300">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-400">
                        No users found matching query
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => (
                      <tr key={u._id} className="hover:bg-slate-50/70 transition-colors dark:hover:bg-slate-800/60">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <Avatar name={u.name} src={u.avatar} size="sm" />
                            <div>
                              <div className="font-bold text-slate-800 dark:text-slate-100">{u.name}</div>
                              <div className="text-[11px] text-slate-400">{u.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-bold text-xs dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-300">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                            <span>{u.points ?? 100} Points</span>
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          {u.isSuperAdmin ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-100 text-rose-800 border border-rose-200 dark:bg-rose-900/40 dark:text-rose-300 dark:border-rose-800">
                              <Shield className="w-3 h-3 text-rose-600 dark:text-rose-400" />
                              SuperAdmin (Single Owner)
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                              Standard Member
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-slate-400 text-[11px]">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}