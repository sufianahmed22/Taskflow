import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWorkspace } from '../context/WorkspaceContext';
import { Button, Input, Modal, Badge, EmptyState, Skeleton, Avatar } from '../components/ui';
import SEO from '../components/common/SEO';
import { useConfirm } from '../components/ui/ConfirmDialog';
import InfoTip from '../components/ui/InfoTip';
import { HELP_TIPS } from '../content/labels';
import api from '../api/axios';
import { useWorkspaceLimits } from '../hooks/useWorkspaceLimits';
import { invalidateBilling } from '../hooks/useBilling';
import LimitNote from '../components/billing/LimitNote';
import { BILLING_TEXT as BT } from '../content/labels';
import {
  FolderKanban,
  Plus,
  Search,
  Filter,
  Calendar,
  CheckCircle2,
  Clock,
  MoreVertical,
  Edit2,
  Archive,
  Trash2,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  UserCheck,
  Shield,
  Users,
} from 'lucide-react';

const PRESET_COLORS = [
  { name: 'Indigo', value: '#6366f1' },
  { name: 'Purple', value: '#8b5cf6' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Emerald', value: '#10b981' },
  { name: 'Amber', value: '#f59e0b' },
  { name: 'Rose', value: '#f43f5e' },
];

export default function ProjectsPage() {
  const { user } = useAuth();
  const { currentWorkspace, members } = useWorkspace();
  const navigate = useNavigate();
  const confirm = useConfirm();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters & Role-Based Project Tabs
  const [roleTab, setRoleTab] = useState('all'); // 'all' | 'supervisor' | 'member'
  const [supervisorSubFilter, setSupervisorSubFilter] = useState('all'); // 'all' | 'active' | 'finished'
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    status: 'planning',
    color: '#6366f1',
    startDate: '',
    dueDate: '',
    supervisorId: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState(null);

  const activeProjectsCount = projects.filter((p) => !p.isArchived).length;
  const isMemberAccount = user?.accountType === 'member';
  const isOwner = !user?.isSuperAdmin && currentWorkspace?.role === 'owner';
  // The limit comes from the plan (server). Without an answer (tutorial) the Free numbers are used.
  const planLimits = useWorkspaceLimits(currentWorkspace?._id);
  const maxProjects = planLimits.maxProjects ?? 2;
  const projectsFull = activeProjectsCount >= maxProjects;
  const canCreateProject = !user?.isSuperAdmin && !isMemberAccount && !projectsFull;

  // Projects assigned to current user for supervision
  const supervisorProjects = useMemo(() => {
    return projects.filter((p) => {
      const supId = p.supervisorId?._id || p.supervisorId;
      return supId?.toString() === user?._id?.toString();
    });
  }, [projects, user?._id]);

  const activeSupervisorProjects = useMemo(() => {
    return supervisorProjects.filter(
      (p) => p.status !== 'completed' && !p.isArchived
    );
  }, [supervisorProjects]);

  const finishedSupervisorProjects = useMemo(() => {
    return supervisorProjects.filter(
      (p) => p.status === 'completed' || p.isArchived
    );
  }, [supervisorProjects]);

  // Projects where current user acts as team member
  const teamMemberProjects = useMemo(() => {
    return projects.filter((p) => {
      // All projects in workspace where member contributes
      return true;
    });
  }, [projects]);

  // Filtered project list according to active role tab & subfilters
  const displayedProjects = useMemo(() => {
    if (roleTab === 'supervisor') {
      if (supervisorSubFilter === 'active') return activeSupervisorProjects;
      if (supervisorSubFilter === 'finished') return finishedSupervisorProjects;
      return supervisorProjects;
    }
    if (roleTab === 'member') {
      return teamMemberProjects;
    }
    return projects;
  }, [
    roleTab,
    supervisorSubFilter,
    projects,
    supervisorProjects,
    activeSupervisorProjects,
    finishedSupervisorProjects,
    teamMemberProjects,
  ]);

  // Fetch projects from backend
  const fetchProjects = useCallback(async () => {
    if (!currentWorkspace?._id) {
      setProjects([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (search.trim()) params.search = search.trim();

      const res = await api.get(`/workspaces/${currentWorkspace._id}/projects`, { params });
      setProjects(res.data.data.projects || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch projects');
    } finally {
      setLoading(false);
    }
  }, [currentWorkspace?._id, statusFilter, search]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const openCreateModal = () => {
    setEditingProject(null);
    setFormData({
      name: '',
      description: '',
      status: 'planning',
      color: '#6366f1',
      startDate: '',
      dueDate: '',
      supervisorId: user?._id || (members && members[0]?.user?._id) || '',
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (project) => {
    setActiveMenuId(null);
    setEditingProject(project);
    setFormData({
      name: project.name || '',
      description: project.description || '',
      status: project.status || 'planning',
      color: project.color || '#6366f1',
      startDate: project.startDate ? project.startDate.split('T')[0] : '',
      dueDate: project.dueDate ? project.dueDate.split('T')[0] : '',
      supervisorId: project.supervisorId?._id || project.supervisorId || user?._id || '',
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const validate = () => {
    const errors = {};
    if (!formData.name.trim()) {
      errors.name = 'Project name is required';
    } else if (formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || !currentWorkspace?._id) return;

    setIsSubmitting(true);
    try {
      if (editingProject) {
        // Update Project
        const res = await api.patch(`/projects/${editingProject._id}`, formData);
        setProjects((prev) =>
          prev.map((p) =>
            p._id === editingProject._id ? { ...p, ...res.data.data.project } : p
          )
        );
      } else {
        // Create Project
        const res = await api.post(`/workspaces/${currentWorkspace._id}/projects`, formData);
        invalidateBilling();
        setProjects((prev) => [res.data.data.project, ...prev]);
      }
      setIsModalOpen(false);
    } catch (err) {
      setFormErrors({
        submit: err.response?.data?.message || 'Failed to save project',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleArchive = async (projectId) => {
    setActiveMenuId(null);
    if (!isOwner) {
      alert('Only the Workspace Owner has permission to archive or restore projects.');
      return;
    }
    const target = projects.find((p) => p._id === projectId);
    const restoring = Boolean(target?.isArchived);
    const ok = await confirm(
      restoring
        ? {
            title: `Restore "${target?.name}"?`,
            message: 'The project will be active again.',
            lose: ['People can change its tasks again.', 'It counts as one of your 2 active projects.'],
            loseTitle: 'What will happen:',
            confirmLabel: 'Yes, restore it',
            danger: false,
          }
        : {
            title: `Archive "${target?.name}"?`,
            message: 'Archiving puts the project away. Nothing is deleted.',
            lose: [
              'Nobody can change the project or its tasks while it is archived.',
              'It stops counting as one of your 2 active projects.',
              'You can restore it later. It can only be deleted for good after 90 days.',
            ],
            loseTitle: 'What will happen:',
            confirmLabel: 'Yes, archive it',
            danger: false,
          }
    );
    if (!ok) return;
    try {
      const res = await api.patch(`/projects/${projectId}/archive`);
      invalidateBilling();
      setProjects((prev) =>
        prev.map((p) => (p._id === projectId ? { ...p, ...res.data.data.project } : p))
      );
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to toggle archive');
    }
  };

  const handleDeleteProject = async (project) => {
    setActiveMenuId(null);
    if (!isOwner) {
      alert('Only the Workspace Owner has permission to permanently delete projects.');
      return;
    }
    if (!project.isArchived) {
      alert('Projects must first be archived before they can be permanently deleted.');
      return;
    }

    // Same rule as the server: counted ONLY from the day it was archived (not from the last edit)
    const msElapsed = project.archivedAt ? Date.now() - new Date(project.archivedAt).getTime() : 0;
    const ninetyDaysMs = 90 * 24 * 60 * 60 * 1000;

    if (msElapsed < ninetyDaysMs) {
      const daysRemaining = Math.max(1, Math.ceil((ninetyDaysMs - msElapsed) / (24 * 60 * 60 * 1000)));
      alert(`This project is archived and scheduled for retention. It can only be permanently deleted after 90 days of archival (${daysRemaining} days remaining).`);
      return;
    }

    const ok = await confirm({
      title: `Delete "${project.name}" for good?`,
      message: 'This cannot be undone.',
      lose: [
        'The project is deleted.',
        'Every task in it is deleted, with its comments and problem reports.',
        'The project discussion and the activity history are deleted.',
      ],
      loseTitle: 'What you will lose:',
      confirmLabel: 'Yes, delete it for good',
      danger: true,
    });
    if (!ok) return;

    try {
      await api.delete(`/projects/${project._id}`);
      setProjects((prev) => prev.filter((p) => p._id !== project._id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete project');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      <SEO title="Projects | TaskFlow" description="Manage team workflows, supervisors, and deliverables." />

      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight dark:text-slate-100">
            Projects
          </h1>
          <p className="text-xs text-slate-500 mt-1 dark:text-slate-400">
            Manage workflows, deliverables, and team timelines in{' '}
            <span className="font-bold text-slate-700 dark:text-slate-300">{currentWorkspace?.name}</span>
          </p>
        </div>

        {!user?.isSuperAdmin && !isMemberAccount && (
          <Button
            variant="primary"
            size="sm"
            leftIcon={Plus}
            onClick={openCreateModal}
            disabled={!canCreateProject}
            title={!canCreateProject ? BT.projectsFullReason(maxProjects) : 'Create new project'}
            className="shadow-sm shadow-indigo-200"
          >
            New Project
          </Button>
        )}
      </div>

      {/* How much of the plan is used; the button above is switched off at the limit */}
      {!user?.isSuperAdmin && !isMemberAccount && (
        <LimitNote text={BT.projectsUsed(activeProjectsCount, maxProjects)} full={projectsFull} />
      )}

      {/* Role Project Tabs: Supervisor Projects vs Team Member Projects */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setRoleTab('all')}
            className={`px-4 py-2 min-h-[44px] text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              roleTab === 'all'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <FolderKanban className="w-3.5 h-3.5" />
            <span>All Projects</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-200/70 dark:bg-slate-700 text-slate-800 dark:text-slate-200">
              {projects.length}
            </span>
          </button>

          <button
            onClick={() => {
              setRoleTab('supervisor');
              setSupervisorSubFilter('all');
            }}
            className={`px-4 py-2 min-h-[44px] text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              roleTab === 'supervisor'
                ? 'bg-purple-600 text-white shadow-sm shadow-purple-200'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Supervisor Projects</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                roleTab === 'supervisor'
                  ? 'bg-purple-500 text-white'
                  : 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300'
              }`}
            >
              {supervisorProjects.length}
            </span>
          </button>

          <button
            onClick={() => setRoleTab('member')}
            className={`px-4 py-2 min-h-[44px] text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              roleTab === 'member'
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Team Member Projects</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                roleTab === 'member'
                  ? 'bg-indigo-500 text-white'
                  : 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
              }`}
            >
              {teamMemberProjects.length}
            </span>
          </button>
        </div>

        {/* When in Supervisor Projects tab: show subfilters for active vs finished projects */}
        {roleTab === 'supervisor' && (
          <div className="flex items-center gap-1.5 bg-purple-50 dark:bg-purple-950/30 p-1 rounded-xl border border-purple-200/80 dark:border-purple-800/60 self-start sm:self-auto text-xs">
            <button
              onClick={() => setSupervisorSubFilter('all')}
              className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-colors cursor-pointer ${
                supervisorSubFilter === 'all'
                  ? 'bg-white dark:bg-purple-900 text-purple-900 dark:text-purple-100 shadow-2xs'
                  : 'text-purple-700 dark:text-purple-300 hover:text-purple-900 dark:hover:text-purple-200'
              }`}
            >
              All ({supervisorProjects.length})
            </button>
            <button
              onClick={() => setSupervisorSubFilter('active')}
              className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-colors cursor-pointer ${
                supervisorSubFilter === 'active'
                  ? 'bg-white dark:bg-purple-900 text-purple-900 dark:text-purple-100 shadow-2xs'
                  : 'text-purple-700 dark:text-purple-300 hover:text-purple-900 dark:hover:text-purple-200'
              }`}
            >
              Active Supervision ({activeSupervisorProjects.length})
            </button>
            <button
              onClick={() => setSupervisorSubFilter('finished')}
              className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition-colors cursor-pointer flex items-center gap-1 ${
                supervisorSubFilter === 'finished'
                  ? 'bg-white dark:bg-purple-900 text-purple-900 dark:text-purple-100 shadow-2xs'
                  : 'text-purple-700 dark:text-purple-300 hover:text-purple-900 dark:hover:text-purple-200'
              }`}
            >
              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
              Finished Projects ({finishedSupervisorProjects.length})
            </button>
          </div>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-3 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3 dark:bg-slate-900 dark:border-slate-800/80">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full min-h-[44px] pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 placeholder-slate-400 dark:border-slate-800"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto min-h-[44px] px-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 bg-slate-50/50 cursor-pointer dark:border-slate-800 dark:text-slate-300 dark:bg-slate-800/60"
          >
            <option value="">All Statuses</option>
            <option value="planning">Planning</option>
            <option value="active">Active</option>
            <option value="on-hold">On Hold</option>
            <option value="completed">Completed</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center gap-2 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 dark:text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Projects Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white border border-slate-200 rounded-3xl p-5 space-y-4 dark:bg-slate-900 dark:border-slate-800">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-2 w-full" />
              <Skeleton className="h-8 w-1/2" />
            </div>
          ))}
        </div>
      ) : displayedProjects.length === 0 ? (
        <EmptyState
          icon={roleTab === 'supervisor' ? Shield : roleTab === 'member' ? Users : FolderKanban}
          title={
            search || statusFilter
              ? 'No matching projects found'
              : roleTab === 'supervisor'
              ? 'No supervisor projects found'
              : roleTab === 'member'
              ? 'No team member projects found'
              : 'No projects yet'
          }
          description={
            search || statusFilter
              ? 'Try adjusting your search criteria or clearing your filters.'
              : roleTab === 'supervisor'
              ? 'You have not been designated as supervisor on any projects in this workspace yet. When designated, they will appear here.'
              : roleTab === 'member'
              ? 'No projects found where you are assigned as a team member.'
              : 'Create your first project to organize tasks, milestones, and deliverables.'
          }
          actionLabel={search || statusFilter ? 'Clear Filters' : 'Create First Project'}
          onAction={
            search || statusFilter
              ? () => {
                  setSearch('');
                  setStatusFilter('');
                }
              : openCreateModal
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedProjects.map((project) => (
            <div
              key={project._id}
              onClick={() => navigate(`/projects/${project._id}`)}
              style={{ borderTop: `4px solid ${project.color || '#6366f1'}` }}
              className="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-2xs hover:shadow-lg hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between group cursor-pointer relative dark:bg-slate-900 dark:border-slate-800/90"
            >
              {/* Card Header & Color Stripe */}
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5 truncate">
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0 ring-2 ring-white shadow-xs dark:ring-slate-800"
                      style={{ backgroundColor: project.color || '#6366f1' }}
                    />
                    <h3 className="text-base font-extrabold text-slate-800 truncate group-hover:text-indigo-600 transition-colors dark:text-slate-100 dark:group-hover:text-indigo-400">
                      {project.name}
                    </h3>
                  </div>

                  {/* Actions Dropdown (Disabled in SuperAdmin Read-Only Mode) */}
                  {!user?.isSuperAdmin && (
                    <div
                      className="relative shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() =>
                          setActiveMenuId(activeMenuId === project._id ? null : project._id)
                        }
                        aria-label="Project actions"
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center p-1.5 text-slate-500 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer dark:text-slate-400 dark:hover:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {activeMenuId === project._id && (
                        <div className="absolute right-0 mt-1 w-44 bg-white border border-slate-200 rounded-xl shadow-lg py-1 z-30 text-xs dark:bg-slate-900 dark:border-slate-800">
                          <button
                            onClick={() => openEditModal(project)}
                            className="w-full flex items-center gap-2 px-3 py-1.5 text-slate-700 hover:bg-slate-50 text-left font-medium dark:text-slate-300 dark:hover:bg-slate-800/60"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            Edit Details
                          </button>
                          {isOwner && (
                            <>
                              <button
                                onClick={() => handleToggleArchive(project._id)}
                                className="w-full flex items-center gap-2 px-3 py-1.5 text-slate-700 hover:bg-slate-50 text-left font-medium dark:text-slate-300 dark:hover:bg-slate-800/60"
                              >
                                <Archive className="w-3.5 h-3.5" />
                                {project.isArchived ? 'Restore Project' : 'Archive Project'}
                              </button>
                              <button
                                onClick={() => handleDeleteProject(project)}
                                className="w-full flex items-center gap-2 px-3 py-1.5 text-rose-600 hover:bg-rose-50 text-left font-medium dark:text-rose-400 dark:hover:bg-rose-950/40"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                {!project.isArchived ? 'Archive First to Delete' : 'Delete (90d Lock)'}
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4 min-h-[32px] dark:text-slate-400">
                  {project.description || 'No description provided.'}
                </p>

                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <Badge variant={project.status} size="sm" dot>
                    {project.status}
                  </Badge>
                  {project.isArchived && (() => {
                    const archiveDate = project.archivedAt || project.updatedAt;
                    const msElapsed = Date.now() - new Date(archiveDate).getTime();
                    const ninetyDaysMs = 90 * 24 * 60 * 60 * 1000;
                    const daysRemaining = Math.max(0, Math.ceil((ninetyDaysMs - msElapsed) / (24 * 60 * 60 * 1000)));
                    return (
                      <span
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800"
                        title={daysRemaining > 0 ? `90-day retention lock: ${daysRemaining} days remaining before permanent deletion` : 'Eligible for deletion'}
                      >
                        Archived {daysRemaining > 0 ? `(${daysRemaining}d lockout)` : '(Deletable)'}
                      </span>
                    );
                  })()}
                  {project.dueDate && (
                    <span className="flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                      <Clock className="w-3 h-3 text-slate-400" />
                      Due {new Date(project.dueDate).toLocaleDateString()}
                    </span>
                  )}
                </div>

                {project.supervisorId && (() => {
                  const isUserSupervisor =
                    (project.supervisorId?._id || project.supervisorId)?.toString() ===
                    user?._id?.toString();
                  return (
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-600 bg-slate-50 border border-slate-200/80 px-2 py-1 rounded-xl w-fit mb-3 dark:text-slate-300 dark:bg-slate-800/60 dark:border-slate-800/80">
                      <Shield
                        className={`w-3.5 h-3.5 ${
                          isUserSupervisor ? 'text-purple-600 dark:text-purple-400' : 'text-indigo-600 dark:text-indigo-400'
                        }`}
                      />
                      <span>
                        Supervisor:{' '}
                        <strong className="text-slate-800 dark:text-slate-100">
                          {project.supervisorId.name || 'Assigned'}
                        </strong>
                        {isUserSupervisor && (
                          <span className="ml-1.5 text-[9px] font-bold text-purple-700 bg-purple-100 px-1.5 py-0.2 rounded-full dark:text-purple-300 dark:bg-purple-900/40">
                            You Lead 🛡️
                          </span>
                        )}
                      </span>
                    </div>
                  );
                })()}
              </div>

              {/* Card Footer: Progress & Metrics */}
              <div className="pt-4 border-t border-slate-100 space-y-2 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-400">
                    {project.taskStats?.done || 0} of {project.taskStats?.total || 0} Tasks Done
                  </span>
                  <span className="text-indigo-600 dark:text-indigo-400">
                    {project.taskStats?.progress || 0}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden dark:bg-slate-800">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${project.taskStats?.progress || 0}%`,
                      backgroundColor: project.color || '#6366f1',
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Project Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProject ? 'Edit Project' : 'Create New Project'}
        description="Organize your tasks and team deliverables under a shared initiative."
        footer={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={isSubmitting}
              onClick={handleSubmit}
            >
              {editingProject ? 'Save Changes' : 'Create Project'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formErrors.submit && (
            <p className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-200 dark:text-rose-400 dark:bg-rose-950/40 dark:border-rose-800">
              {formErrors.submit}
            </p>
          )}

          <Input
            label="Project Name"
            placeholder="e.g. Website Overhaul v2, API Gateway"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            error={formErrors.name}
            required
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 tracking-wide mb-1.5 dark:text-slate-300">
              Description (Optional)
            </label>
            <textarea
              rows={3}
              placeholder="Outline project objectives, milestones, or deliverables..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 placeholder-slate-400 dark:border-slate-700"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 tracking-wide mb-1.5 dark:text-slate-300">
                Initial Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 bg-white dark:border-slate-700 dark:text-slate-300 dark:bg-slate-900"
              >
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="on-hold">On Hold</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 tracking-wide mb-1.5 dark:text-slate-300">
                Color Theme
              </label>
              <div className="flex items-center gap-2 pt-1">
                {PRESET_COLORS.map((col) => (
                  <button
                    key={col.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, color: col.value })}
                    className={`w-6 h-6 rounded-full transition-transform cursor-pointer ${
                      formData.color === col.value
                        ? 'ring-2 ring-indigo-600 ring-offset-2 scale-110'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: col.value }}
                    title={col.name}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Start Date"
              type="date"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
            />
            <Input
              label="Target Due Date"
              type="date"
              value={formData.dueDate}
              onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 tracking-wide mb-1.5 dark:text-slate-300">
              Project Supervisor (checks the work)
              <InfoTip text={HELP_TIPS.supervisor} label="What is a project supervisor?" />
            </label>
            <select
              value={formData.supervisorId}
              onChange={(e) => setFormData({ ...formData, supervisorId: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 bg-white dark:border-slate-700 dark:text-slate-300 dark:bg-slate-900"
            >
              <option value={user?._id}>You ({user?.name || 'Self'})</option>
              {members &&
                members
                  .filter((m) => m.user && m.user._id !== user?._id)
                  .map((m) => (
                    <option key={m.user._id} value={m.user._id}>
                      {m.user.name} ({m.role})
                    </option>
                  ))}
            </select>
            <p className="text-[11px] text-slate-400 mt-1">
              The supervisor reviews deliverable submissions and passes or rejects tasks with feedback.
            </p>
          </div>
        </form>
      </Modal>
    </div>
  );
}
