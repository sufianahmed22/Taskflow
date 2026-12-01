import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWorkspace } from '../context/WorkspaceContext';
import api from '../api/axios';
import { Button, Badge, Skeleton, Input, Avatar, EmptyState } from '../components/ui';
import SEO from '../components/common/SEO';
import { useConfirm } from '../components/ui/ConfirmDialog';
import InfoTip from '../components/ui/InfoTip';
import { HELP_TIPS } from '../content/labels';
import { TaskDetailSection } from '../components/kanban/TaskDetailSection';
import ProjectProgress from '../components/project/ProjectProgress';
import { canAddTasksTo } from '../utils/roles';
import { CreateTaskModal } from '../components/kanban/CreateTaskModal';
import { useSocket } from '../context/SocketContext';
import { ProjectDiscussionSection } from '../components/project/ProjectDiscussionSection';
import ProjectTeam from '../components/project/ProjectTeam';
import {
  FolderKanban,
  ArrowLeft,
  Calendar,
  Clock,
  CheckCircle2,
  Users,
  CheckSquare,
  Edit2,
  Trash2,
  Archive,
  Sparkles,
  AlertCircle,
  Search,
  Filter,
  Plus,
  Zap,
  UserCheck,
  AlertTriangle,
  ExternalLink,
  MessageSquare,
  Shield,
  Layers,
  RotateCcw,
} from 'lucide-react';

export default function ProjectDetailsPage() {
  const { user } = useAuth();
  const { members, currentWorkspace } = useWorkspace();
  const { socket } = useSocket();
  const { projectId } = useParams();
  const navigate = useNavigate();
  const confirm = useConfirm();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // View Tab: 'tasks' | 'discussions' | 'team'
  const [activeTab, setActiveTab] = useState('tasks');

  // Tasks State
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [tasksError, setTasksError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedTask, setSelectedTask] = useState(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const detailSectionRef = useRef(null);

  const isOwner = !user?.isSuperAdmin && currentWorkspace?.role === 'owner';
  // The Owner, Admins and the supervisor of THIS project can add and remove people (the server checks it too)
  const canManageTeam = !user?.isSuperAdmin && Boolean(
    ['owner', 'admin'].includes(currentWorkspace?.role) ||
    (project?.supervisorId?._id && String(project.supervisorId._id) === String(user?._id))
  );

  // Fetch project details
  useEffect(() => {
    const fetchProject = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await api.get(`/projects/${projectId}`);
        setProject(res.data.data.project);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load project details');
      } finally {
        setLoading(false);
      }
    };

    if (projectId) {
      fetchProject();
    }
  }, [projectId]);

  // Fetch project tasks
  const fetchTasks = async () => {
    try {
      setLoadingTasks(true);
      setTasksError('');
      const res = await api.get(`/projects/${projectId}/tasks`);
      setTasks(res.data.data.tasks || []);
    } catch (err) {
      setTasksError(err.response?.data?.message || 'Failed to load project tasks');
    } finally {
      setLoadingTasks(false);
    }
  };

  useEffect(() => {
    if (projectId) {
      fetchTasks();
    }
  }, [projectId]);

  const handleToggleArchive = async () => {
    if (!isOwner) {
      alert('Only the Workspace Owner has permission to archive or restore projects.');
      return;
    }
    const restoring = Boolean(project?.isArchived);
    const ok = await confirm(
      restoring
        ? { title: `Restore "${project?.name}"?`, message: 'The project will be active again.', lose: ['People can change its tasks again.', 'It counts as one of your 2 active projects.'], loseTitle: 'What will happen:', confirmLabel: 'Yes, restore it', danger: false }
        : { title: `Archive "${project?.name}"?`, message: 'Archiving puts the project away. Nothing is deleted.', lose: ['Nobody can change the project or its tasks while it is archived.', 'It stops counting as one of your 2 active projects.', 'You can restore it later. It can only be deleted for good after 90 days.'], loseTitle: 'What will happen:', confirmLabel: 'Yes, archive it', danger: false }
    );
    if (!ok) return;
    try {
      const res = await api.patch(`/projects/${projectId}/archive`);
      setProject((prev) => ({ ...prev, ...res.data.data.project }));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update archive status');
    }
  };

  // A new task made here (or by someone else, live) shows in the list at once and the numbers are refreshed
  const refreshProjectNumbers = () => {
    api.get(`/projects/${projectId}`).then((res) => setProject(res.data.data.project)).catch(() => {});
  };
  const handleTaskCreated = (newTask) => {
    setTasks((prev) => (prev.some((t) => t._id === newTask._id) ? prev : [newTask, ...prev]));
    refreshProjectNumbers();
  };

  useEffect(() => {
    if (!socket || !projectId) return undefined;
    const onCreated = (newTask) => {
      if (String(newTask?.projectId?._id || newTask?.projectId) !== String(projectId)) return;
      handleTaskCreated(newTask);
    };
    // Someone started or completed the project, or a new task reopened it
    const onProject = (fields) => {
      if (String(fields?.projectId) !== String(projectId)) return;
      const { projectId: _ignored, ...rest } = fields;
      setProject((prev) => (prev ? { ...prev, ...rest } : prev));
    };
    socket.on('task:created', onCreated);
    socket.on('project:updated', onProject);
    return () => { socket.off('task:created', onCreated); socket.off('project:updated', onProject); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, projectId]);

  const handleSelectTask = (task) => {
    setSelectedTask((prev) => (prev?._id === task._id ? null : task));
  };

  const handleTaskUpdated = (updatedTask) => {
    setTasks((prev) =>
      prev.map((t) => (t._id === updatedTask._id ? updatedTask : t))
    );
    setSelectedTask(updatedTask);
    // Also refresh project stats
    if (projectId) {
      api.get(`/projects/${projectId}`).then((res) => {
        setProject(res.data.data.project);
      });
    }
  };

  const handleTaskDeleted = (deletedTaskId) => {
    setTasks((prev) => prev.filter((t) => t._id !== deletedTaskId));
    setSelectedTask(null);
    refreshProjectNumbers();
  };

  // Filter tasks by status and search keyword
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const matchesStatus =
        statusFilter === 'all' || t.status === statusFilter;
      const matchesSearch =
        !searchQuery.trim() ||
        t.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.description?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [tasks, statusFilter, searchQuery]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-44 w-full rounded-3xl" />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-24 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl text-center space-y-4 max-w-lg mx-auto">
        <div className="w-12 h-12 bg-rose-50 dark:bg-rose-950/40 text-rose-600 rounded-2xl flex items-center justify-center mx-auto dark:text-rose-400">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Project Not Found</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">{error || 'Unable to locate project.'}</p>
        <Link to="/projects">
          <Button variant="outline" size="sm" leftIcon={ArrowLeft}>
            Back to Projects
          </Button>
        </Link>
      </div>
    );
  }

  const { taskStats } = project;

  return (
    <div className="space-y-8 animate-in fade-in duration-150">
      <SEO
        title={`${project.name} | Project Details`}
        description={project.description || 'View project tasks, timeline, deliverables, and supervisor details.'}
      />

      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 dark:text-slate-400">
        <Link to="/projects" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          Projects
        </Link>
        <span>/</span>
        <span className="text-slate-700 dark:text-slate-300 truncate">{project.name}</span>
      </div>

      {/* Project Banner Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xs space-y-6 transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className="w-4 h-4 rounded-full shrink-0 shadow-2xs ring-2 ring-white dark:ring-slate-800"
                style={{ backgroundColor: project.color || '#6366f1' }}
              />
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
                {project.name}
              </h1>
              <ProjectProgress
                project={project}
                user={user}
                workspaceRole={currentWorkspace?.role}
                onChange={(fields) => setProject((prev) => ({ ...prev, ...fields }))}
              />
              {project.isArchived && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  Archived
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
              {project.description || 'No description provided for this project.'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isOwner && (
              <Button
                variant="outline"
                size="sm"
                leftIcon={Archive}
                onClick={handleToggleArchive}
              >
                {project.isArchived ? 'Restore Project' : 'Archive Project'}
              </Button>
            )}
            {isOwner && (
              <InfoTip text={HELP_TIPS.archive} label="What does archive mean?" />
            )}
            <Link to={`/tasks?projectId=${project._id}`}>
              <Button variant="primary" size="sm" leftIcon={Layers}>
                Open the tasks board
              </Button>
            </Link>
          </div>
        </div>

        {/* 90-Day Retention Lockout Alert if Archived */}
        {project.isArchived && (
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5 dark:text-amber-400" />
              <div>
                <p className="font-bold">
                  Archived Project (90-Day Retention Policy)
                </p>
                <p className="text-[11px] text-amber-800 dark:text-amber-300 mt-0.5 leading-relaxed">
                  Archived on {new Date(project.archivedAt || project.updatedAt).toLocaleDateString()}.
                  {(() => {
                    const archiveDate = project.archivedAt || project.updatedAt;
                    const msElapsed = Date.now() - new Date(archiveDate).getTime();
                    const ninetyDaysMs = 90 * 24 * 60 * 60 * 1000;
                    const daysRemaining = Math.max(0, Math.ceil((ninetyDaysMs - msElapsed) / (24 * 60 * 60 * 1000)));
                    return daysRemaining > 0
                      ? ` It must remain in the archive for 90 days before permanent deletion is permitted (${daysRemaining} days remaining).`
                      : ' 90 days have elapsed. The Workspace Owner can now permanently delete this project.';
                  })()}
                </p>
              </div>
            </div>
            {isOwner && (
              <Button
                variant="outline"
                size="xs"
                onClick={handleToggleArchive}
                leftIcon={RotateCcw}
              >
                Restore Project
              </Button>
            )}
          </div>
        )}

        {/* Date & Metadata */}
        <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 font-medium">
          {project.startDate && (
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>Started {new Date(project.startDate).toLocaleDateString()}</span>
            </div>
          )}
          {project.dueDate && (
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>Target Due {new Date(project.dueDate).toLocaleDateString()}</span>
            </div>
          )}
          {project.supervisorId && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200/80 dark:border-purple-800 text-purple-700 dark:text-purple-300">
              <Shield className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span>Supervisor: <strong>{project.supervisorId.name || 'Assigned Lead'}</strong> (🛡️ Lead)</span>
            </div>
          )}
          {project.createdBy?.name && (
            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              <span>Created by {project.createdBy.name}</span>
            </div>
          )}
        </div>

        {/* Progress Bar */}
        <div className="space-y-2 pt-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-slate-500 dark:text-slate-400">Overall Deliverable Completion</span>
            <span className="text-indigo-600 dark:text-indigo-400">{taskStats?.progress || 0}% Complete</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${taskStats?.progress || 0}%`,
                backgroundColor: project.color || '#6366f1',
              }}
            />
          </div>
        </div>
      </div>

      {/* Main Project Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('tasks')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'tasks'
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <CheckSquare className="w-4 h-4" />
          <span>Tasks & Deliverables</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200">
            {tasks.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('discussions')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'discussions'
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Project Discussions</span>
        </button>

        <button
          onClick={() => setActiveTab('team')}
          className={`px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'team'
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Project Team & Supervisor</span>
        </button>
      </div>

      {/* TAB 1: Tasks & Deliverables View */}
      {activeTab === 'tasks' && (
        <div className="space-y-6">
          {/* Task Breakdown Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'To Do', count: taskStats?.todo || 0, color: 'text-slate-700 dark:text-slate-300', bg: 'bg-slate-100 dark:bg-slate-800' },
              { label: 'In Progress', count: taskStats?.inProgress || 0, color: 'text-blue-700 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-950/40' },
              { label: 'Waiting for review', count: taskStats?.inReview || 0, color: 'text-purple-700 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-950/40' },
              { label: 'Completed', count: taskStats?.done || 0, color: 'text-emerald-700 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/40' },
            ].map((item, idx) => (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shadow-2xs text-center space-y-1 transition-colors"
              >
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400">
                  {item.label}
                </span>
                <p className={`text-2xl font-black ${item.color}`}>{item.count}</p>
              </div>
            ))}
          </div>

          {/* Deliverables List Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xs space-y-6 transition-colors">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
                  <CheckSquare className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  Project Deliverables & Tasks
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Click any task to inspect details, log time, or review supervisor approvals inline.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Search Input */}
                <div className="relative w-full sm:w-60">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search tasks..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>

                <Link to={`/tasks?projectId=${project._id}`}>
                  <Button variant="outline" size="sm" rightIcon={ExternalLink}>
                    Board View
                  </Button>
                </Link>
                {canAddTasksTo(user, currentWorkspace?.role, project) && (
                  <Button variant="primary" size="sm" leftIcon={Plus} onClick={() => setIsCreateOpen(true)}>
                    New task
                  </Button>
                )}
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 text-xs font-semibold">
              {[
                { id: 'all', label: 'All Tasks', count: tasks.length },
                { id: 'todo', label: 'To Do', count: tasks.filter((t) => t.status === 'todo').length },
                { id: 'in-progress', label: 'In Progress', count: tasks.filter((t) => t.status === 'in-progress').length },
                { id: 'in-review', label: 'Waiting for review', count: tasks.filter((t) => t.status === 'in-review').length },
                { id: 'done', label: 'Completed', count: tasks.filter((t) => t.status === 'done').length },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                    statusFilter === tab.id
                      ? 'bg-indigo-600 text-white font-bold shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      statusFilter === tab.id
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            {/* Tasks List */}
            {loadingTasks ? (
              <div className="space-y-3 animate-pulse">
                <Skeleton className="h-16 w-full rounded-2xl" />
                <Skeleton className="h-16 w-full rounded-2xl" />
                <Skeleton className="h-16 w-full rounded-2xl" />
              </div>
            ) : filteredTasks.length === 0 ? (
              <EmptyState
                icon={CheckSquare}
                title={searchQuery ? 'No matching deliverables' : 'No tasks created yet'}
                description={
                  searchQuery
                    ? `No tasks match your search query "${searchQuery}".`
                    : 'Get started by creating your first task in this project on the task board.'
                }
                action={
                  <Link to={`/tasks?projectId=${project._id}`}>
                    <Button variant="primary" size="sm" leftIcon={Layers}>
                      Create Tasks on Board
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="space-y-3">
                {filteredTasks.map((task) => {
                  const isOverdue =
                    task.dueDate &&
                    new Date(task.dueDate) < new Date() &&
                    task.status !== 'done';
                  const isDailyOverdue =
                    task.isDailyTask &&
                    task.dailyDeadline &&
                    new Date(task.dailyDeadline) < new Date() &&
                    task.status !== 'done';
                  const isSelected = selectedTask?._id === task._id;

                  return (
                    <div key={task._id} className="space-y-3">
                      <div
                        onClick={() => handleSelectTask(task)}
                        className={`group flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'border-indigo-600 ring-2 ring-indigo-500/20 bg-indigo-50/40 dark:bg-indigo-950/30'
                            : 'border-slate-200/80 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/40 hover:bg-white dark:hover:bg-slate-800/80 hover:border-indigo-200 dark:hover:border-indigo-800 hover:shadow-xs'
                        }`}
                      >
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">
                              {task.title}
                            </h4>
                            <Badge variant={task.status} size="sm">
                              {task.status}
                            </Badge>
                            <Badge variant={task.priority} size="sm">
                              {task.priority}
                            </Badge>
                            {task.isFlagged && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300 animate-pulse dark:bg-rose-900/40 dark:text-rose-300 dark:border-rose-700">
                                🚨 Blocker Flagged
                              </span>
                            )}
                            {task.isDailyTask && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                                <Zap className="w-3 h-3 text-amber-500 fill-amber-500" />
                                24h Daily (-10 pts if late)
                              </span>
                            )}
                            {isDailyOverdue && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900">
                                <AlertTriangle className="w-3 h-3 text-rose-500" />
                                Daily Overdue
                              </span>
                            )}
                          </div>
                          {task.description && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                              {task.description}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-4 shrink-0 text-xs text-slate-500 dark:text-slate-400 font-medium">
                          {task.dueDate && (
                            <div className={`flex items-center gap-1 ${isOverdue ? 'text-rose-600 dark:text-rose-400 font-bold' : ''}`}>
                              <Calendar className="w-3.5 h-3.5" />
                              <span>{new Date(task.dueDate).toLocaleDateString()}</span>
                            </div>
                          )}

                          {task.totalLoggedSeconds > 0 && (
                            <div className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400">
                              <Clock className="w-3.5 h-3.5" />
                              <span>{Math.round(task.totalLoggedSeconds / 60)}m</span>
                            </div>
                          )}

                          {task.assigneeIds && task.assigneeIds.length > 0 && (
                            <div className="flex -space-x-1.5 overflow-hidden">
                              {task.assigneeIds.slice(0, 3).map((assignee) => (
                                <Avatar
                                  key={assignee._id || assignee}
                                  name={assignee.name || 'Member'}
                                  size="xs"
                                  className="ring-2 ring-white dark:ring-slate-800"
                                />
                              ))}
                            </div>
                          )}

                          <Button
                            variant={isSelected ? 'primary' : 'outline'}
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectTask(task);
                            }}
                            className="font-semibold shadow-2xs"
                          >
                            {isSelected ? 'Collapse' : 'Details'}
                          </Button>
                        </div>
                      </div>

                      {/* Render TaskDetailSection RIGHT BELOW this clicked task! */}
                      {isSelected && (
                        <div className="pt-1 pb-2 animate-in fade-in slide-in-from-top-2 duration-200">
                          <TaskDetailSection
                            task={selectedTask}
                            onClose={() => setSelectedTask(null)}
                            project={project}
                            workspaceMembers={members}
                            onUpdated={handleTaskUpdated}
                            onDeleted={handleTaskDeleted}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      <CreateTaskModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        projects={[project]}
        defaultProjectId={project._id}
        lockProject
        workspaceMembers={members}
        projectTeamIds={(project.team || []).map((m) => m._id)}
        onCreated={handleTaskCreated}
      />

      {/* TAB 2: Project Discussion Thread */}
      {activeTab === 'discussions' && (
        <ProjectDiscussionSection projectId={project._id} isOwner={isOwner} />
      )}

      {/* TAB 3: Project Team & Supervisor Overview */}
      {activeTab === 'team' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xs space-y-6">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              Project Leadership & Collaborators
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Supervisors review and approve deliverables; team members collaborate on tasks.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Designated Supervisor Card */}
            <div className="p-5 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/60 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-purple-700 dark:text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5" />
                  Designated Project Supervisor
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-purple-200 dark:bg-purple-900 text-purple-800 dark:text-purple-100">
                  Supervisor 🛡️
                </span>
              </div>
              <div className="flex items-center gap-3.5 pt-1">
                <Avatar name={project.supervisorId?.name || 'Supervisor'} size="lg" />
                <div>
                  <h4 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
                    {project.supervisorId?.name || 'Assigned Lead'}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {project.supervisorId?.email || 'Project Inspector'}
                  </p>
                  <p className="text-[11px] text-purple-600 dark:text-purple-400 font-semibold mt-1">
                    Authorized to approve tasks and award +15 points
                  </p>
                </div>
              </div>
            </div>

            {/* Workspace Creator Card */}
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
              <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <FolderKanban className="w-3.5 h-3.5 text-indigo-500" />
                Project Creator
              </span>
              <div className="flex items-center gap-3.5 pt-1">
                <Avatar name={project.createdBy?.name || 'Creator'} size="lg" />
                <div>
                  <h4 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
                    {project.createdBy?.name || 'Project Owner'}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {project.createdBy?.email || ''}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Created on {new Date(project.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* The people on this project: supervisor first, then everyone added to the team */}
          <ProjectTeam
            project={project}
            workspaceMembers={members}
            canManage={canManageTeam}
            onTeamChange={(team) => setProject((prev) => ({ ...prev, team, memberIds: team.filter((m) => !m.isSupervisor).map((m) => m._id) }))}
          />
        </div>
      )}
    </div>
  );
}
