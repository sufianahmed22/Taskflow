import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTaskPatchEvents } from '../hooks/useTaskPatchEvents';
import { applyTaskEventToList } from '../utils/taskEvents';
import { canAddTasksTo } from '../utils/roles';
import { useDemo } from '../context/DemoContext';
import { useTour } from '../components/tutorial/TourContext';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import {
  Kanban,
  List as ListIcon,
  Plus,
  Search,
  Filter,
  Layers,
  FolderKanban,
  CheckSquare,
  RefreshCw,
  AlertCircle,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Trash2,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useWorkspace } from '../context/WorkspaceContext';
import { useSocket } from '../context/SocketContext';
import { Button, Input, Skeleton, EmptyState, Badge, Avatar } from '../components/ui';
import SEO from '../components/common/SEO';
import {
  KanbanColumn,
  TaskCard,
  CreateTaskModal,
  TaskDetailSection,
  TaskCalendarView,
} from '../components/kanban';

import KanbanTour from '../components/help/KanbanTour';
import ViewsMenu from '../components/tasks/ViewsMenu';
import BulkBar from '../components/tasks/BulkBar';
import { STATUS_LABELS, WORK_TEXT } from '../content/labels';

const COLUMNS = [
  { id: 'todo', title: STATUS_LABELS.todo, color: '#94a3b8' },
  { id: 'in-progress', title: STATUS_LABELS['in-progress'], color: '#6366f1' },
  { id: 'in-review', title: STATUS_LABELS['in-review'], color: '#f59e0b' },
  { id: 'done', title: STATUS_LABELS.done, color: '#10b981' },
];

export default function TasksPage() {
  const { user } = useAuth();
  const { currentWorkspace, members } = useWorkspace();
  // The older board tour must not pop up on top of a tutorial, or inside the sample company
  const tutorialRunning = useDemo().active || useTour().active;
  const { socket } = useSocket();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlProjectId = searchParams.get('projectId');
  const urlTaskId = searchParams.get('taskId');

  // Tasks and Projects data
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // View mode: 'board', 'list', or 'calendar'
  const [viewMode, setViewMode] = useState('board');

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedProject, setSelectedProject] = useState(urlProjectId || 'all');
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [onlyMyTasks, setOnlyMyTasks] = useState(false);
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [dueThisWeek, setDueThisWeek] = useState(false);
  const [waitingForMyReview, setWaitingForMyReview] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState(() => new Set());

  // Sorting State (Milestone 9)
  const [sortBy, setSortBy] = useState('position');
  const [sortOrder, setSortOrder] = useState('asc');

  // Pagination State for List View (Milestone 9)
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createDefaultStatus, setCreateDefaultStatus] = useState('todo');
  const [createDefaultDueDate, setCreateDefaultDueDate] = useState('');
  const [selectedTask, setSelectedTask] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const detailSectionRef = useRef(null);

  // Active Dragged Task (for DnD)
  const [activeTask, setActiveTask] = useState(null);

  // DND Kit Sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Debounce search query input (300ms)
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1); // reset to page 1 on new search
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Sync url param if changed
  useEffect(() => {
    if (urlProjectId) {
      setSelectedProject(urlProjectId);
    }
  }, [urlProjectId]);

  // Fetch Projects in workspace
  const fetchProjects = useCallback(async () => {
    if (!currentWorkspace?._id) return;
    try {
      const res = await api.get(`/workspaces/${currentWorkspace._id}/projects`);
      setProjects(res.data.data.projects || []);
    } catch (err) {
      console.error('Failed to fetch workspace projects:', err);
    }
  }, [currentWorkspace?._id]);

  // Fetch Tasks with query filters, sorting, and pagination
  const fetchTasks = useCallback(async () => {
    if (!currentWorkspace?._id) {
      setTasks([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const params = {};
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (selectedProject !== 'all') params.projectId = selectedProject;
      if (selectedPriority !== 'all') params.priority = selectedPriority;
      if (selectedStatus !== 'all') params.status = selectedStatus;
      if (onlyMyTasks && user?._id) params.assigneeId = user._id;
      if (overdueOnly) params.overdue = true;
      if (dueThisWeek) params.dueThisWeek = true;
      if (waitingForMyReview) params.waitingForMyReview = true;
      if (showArchived) params.archived = true;
      params.tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (sortBy) params.sortBy = sortBy;
      if (sortOrder) params.sortOrder = sortOrder;

      // When in list view, apply pagination parameters
      if (viewMode === 'list') {
        params.page = page;
        params.limit = limit;
      }

      const res = await api.get(`/workspaces/${currentWorkspace._id}/tasks`, {
        params,
      });

      const fetchedTasks = res.data.data.tasks || [];
      setTasks(fetchedTasks);

      if (res.data.data.pagination) {
        setPagination(res.data.data.pagination);
      } else {
        setPagination({
          total: fetchedTasks.length,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        });
      }

      // If urlTaskId present, open details modal automatically
      if (urlTaskId) {
        const target = fetchedTasks.find((t) => t._id === urlTaskId);
        if (target) {
          setSelectedTask(target);
          setIsDetailOpen(true);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load workspace tasks');
    } finally {
      setLoading(false);
    }
  }, [
    currentWorkspace?._id,
    debouncedSearch,
    selectedProject,
    selectedPriority,
    selectedStatus,
    onlyMyTasks,
    overdueOnly,
    dueThisWeek,
    waitingForMyReview,
    showArchived,
    user?._id,
    sortBy,
    sortOrder,
    viewMode,
    page,
    limit,
    urlTaskId,
  ]);

  const fetchRef = useRef(null);
  fetchRef.current = fetchTasks;

  useEffect(() => {
    fetchProjects();
    fetchTasks();
  }, [fetchProjects, fetchTasks]);

  // Real-Time Task Collaboration Events (Milestone 12)
  useEffect(() => {
    if (!socket) return;

    const handleRealtimeTaskCreated = (newTask) => {
      setTasks((prev) => {
        if (prev.some((t) => t._id === newTask._id)) return prev;
        return [newTask, ...prev];
      });
    };

    const handleRealtimeTaskUpdated = (updatedTask) => {
      setTasks((prev) =>
        prev.map((t) => (t._id === updatedTask._id ? updatedTask : t))
      );
    };

    const handleRealtimeTaskPosition = ({ _id, status, position }) => {
      setTasks((prev) =>
        prev.map((t) => (t._id === _id ? { ...t, status, position } : t))
      );
    };

    const handleRealtimeTaskDeleted = ({ taskId }) => {
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
    };

    socket.on('task:created', handleRealtimeTaskCreated);
    socket.on('task:updated', handleRealtimeTaskUpdated);
    socket.on('task:position_updated', handleRealtimeTaskPosition);
    socket.on('task:deleted', handleRealtimeTaskDeleted);
    const handleBulk = () => fetchRef.current?.();
    socket.on('task:bulk_updated', handleBulk);

    return () => {
      socket.off('task:created', handleRealtimeTaskCreated);
      socket.off('task:updated', handleRealtimeTaskUpdated);
      socket.off('task:position_updated', handleRealtimeTaskPosition);
      socket.off('task:deleted', handleRealtimeTaskDeleted);
      socket.off('task:bulk_updated', handleBulk);
    };
  }, [socket]);

  // Live review / timer changes: merge the changed fields into the task shown on the board
  useTaskPatchEvents((payload) => {
    setTasks((prev) => applyTaskEventToList(prev, payload));
  });

  // Group Tasks by Column for Board View
  const tasksByColumn = useMemo(() => {
    const grouped = {
      todo: [],
      'in-progress': [],
      'in-review': [],
      done: [],
    };

    tasks.forEach((task) => {
      const colId = grouped[task.status] ? task.status : 'todo';
      grouped[colId].push(task);
    });

    Object.keys(grouped).forEach((colId) => {
      grouped[colId].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
    });

    return grouped;
  }, [tasks]);

  // Toggle Column Sort Order in List View
  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  // Drag and Drop Handlers for the board
  const handleDragStart = (event) => {
    if (user?.isSuperAdmin) return;
    const { active } = event;
    const task = tasks.find((t) => t._id === active.id);
    if (task) {
      setActiveTask(task);
    }
  };

  const handleDragOver = (event) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;
    if (activeId === overId) return;

    const isOverColumn = COLUMNS.some((col) => col.id === overId);
    let targetStatus;

    if (isOverColumn) {
      targetStatus = overId;
    } else {
      const overTask = tasks.find((t) => t._id === overId);
      if (overTask) {
        targetStatus = overTask.status;
      }
    }

    if (!targetStatus) return;

    setTasks((prevTasks) => {
      const activeIdx = prevTasks.findIndex((t) => t._id === activeId);
      if (activeIdx === -1) return prevTasks;

      const currentStatus = prevTasks[activeIdx].status;
      if (currentStatus !== targetStatus) {
        const updated = [...prevTasks];
        updated[activeIdx] = {
          ...updated[activeIdx],
          status: targetStatus,
        };
        return updated;
      }
      return prevTasks;
    });
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    let targetStatus;
    let targetIndex = 0;

    const isOverColumn = COLUMNS.some((col) => col.id === overId);

    if (isOverColumn) {
      targetStatus = overId;
      const colTasks = tasks.filter(
        (t) => t.status === targetStatus && t._id !== activeId
      );
      targetIndex = colTasks.length;
    } else {
      const overTask = tasks.find((t) => t._id === overId);
      if (!overTask) return;
      targetStatus = overTask.status;
      const colTasks = tasks.filter((t) => t.status === targetStatus);
      const overIdx = colTasks.findIndex((t) => t._id === overId);
      targetIndex = overIdx >= 0 ? overIdx : colTasks.length;
    }

    setTasks((prevTasks) => {
      const taskIndex = prevTasks.findIndex((t) => t._id === activeId);
      if (taskIndex === -1) return prevTasks;

      const updated = [...prevTasks];
      updated[taskIndex] = {
        ...updated[taskIndex],
        status: targetStatus,
        position: targetIndex,
      };
      return updated;
    });

    try {
      await api.patch(`/tasks/${activeId}/position`, {
        status: targetStatus,
        position: targetIndex,
      });
    } catch (err) {
      console.error('Failed to update task position:', err);
      fetchTasks();
    }
  };

  // "Move to..." menu: the same move as dragging, for keyboard, screen reader and touch users
  const [moveNote, setMoveNote] = useState('');
  const handleMoveTask = async (task, targetStatus) => {
    if (!task || task.status === targetStatus) return;
    const targetIndex = tasks.filter((t) => t.status === targetStatus && t._id !== task._id).length;
    const columnTitle = COLUMNS.find((c) => c.id === targetStatus)?.title || targetStatus;
    const before = task;
    setTasks((prev) => prev.map((t) => (t._id === task._id ? { ...t, status: targetStatus, position: targetIndex } : t)));
    try {
      await api.patch(`/tasks/${task._id}/position`, { status: targetStatus, position: targetIndex });
      setMoveNote(`Moved "${task.title}" to ${columnTitle}.`);
    } catch (err) {
      setTasks((prev) => prev.map((t) => (t._id === task._id ? before : t)));
      setMoveNote(`Could not move "${task.title}". ${err?.response?.data?.message || 'Try again.'}`);
      fetchTasks();
    }
  };

  // Modals callbacks
  // Only the Owner, Admins and the supervisor of a project add tasks to it. Team members just work on their tasks.
  const addableProjects = useMemo(
    () => projects.filter((p) => canAddTasksTo(user, currentWorkspace?.role, p)),
    [projects, user, currentWorkspace?.role]
  );
  const canAddAny = addableProjects.length > 0;

  const handleOpenCreate = (columnId = 'todo', dueDate = '') => {
    if (!projects || projects.length === 0) {
      alert('You must have at least one project created first. All tasks must belong to a specific project.');
      return;
    }
    setCreateDefaultStatus(columnId);
    setCreateDefaultDueDate(dueDate);
    setIsCreateOpen(true);
  };

  const handleTaskCreated = (newTask) => {
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleTaskClick = (task) => {
    setSelectedTask(task);
    setIsDetailOpen(true);
    setTimeout(() => {
      detailSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const handleTaskUpdated = (updatedTask) => {
    setTasks((prev) =>
      prev.map((t) => (t._id === updatedTask._id ? updatedTask : t))
    );
    setSelectedTask(updatedTask);
  };

  const handleTaskDeleted = (taskId) => {
    setTasks((prev) => prev.filter((t) => t._id !== taskId));
    setIsDetailOpen(false);
  };

  const handleResetFilters = () => {
    setSelectedProject('all');
    setSelectedPriority('all');
    setSelectedStatus('all');
    setOnlyMyTasks(false);
    setOverdueOnly(false);
    setDueThisWeek(false);
    setWaitingForMyReview(false);
    setSearchQuery('');
    setDebouncedSearch('');
    setSortBy('position');
    setSortOrder('asc');
    setPage(1);
    setSearchParams({});
  };

  const hasActiveFilters =
    selectedProject !== 'all' ||
    selectedPriority !== 'all' ||
    selectedStatus !== 'all' ||
    onlyMyTasks ||
    overdueOnly ||
    dueThisWeek ||
    waitingForMyReview ||
    searchQuery.trim().length > 0;

  // The filters a saved view can hold (same names the server accepts)
  const currentFilters = {
    ...(searchQuery.trim() ? { search: searchQuery.trim().slice(0, 100) } : {}),
    ...(selectedProject !== 'all' ? { projectId: selectedProject } : {}),
    ...(selectedPriority !== 'all' ? { priority: selectedPriority } : {}),
    ...(selectedStatus !== 'all' ? { status: selectedStatus } : {}),
    ...(onlyMyTasks ? { onlyMine: true } : {}),
    ...(overdueOnly ? { overdue: true } : {}),
    ...(dueThisWeek ? { dueThisWeek: true } : {}),
    ...(waitingForMyReview ? { waitingForMyReview: true } : {}),
    ...(sortBy !== 'position' ? { sortBy } : {}),
    ...(sortOrder !== 'asc' ? { sortOrder } : {}),
  };
  const applyView = (f) => {
    setSearchQuery(f.search || '');
    setDebouncedSearch(f.search || '');
    setSelectedProject(f.projectId || 'all');
    setSelectedPriority(f.priority || 'all');
    setSelectedStatus(f.status || 'all');
    setOnlyMyTasks(Boolean(f.onlyMine));
    setOverdueOnly(Boolean(f.overdue));
    setDueThisWeek(Boolean(f.dueThisWeek));
    setWaitingForMyReview(Boolean(f.waitingForMyReview));
    setSortBy(f.sortBy || 'position');
    setSortOrder(f.sortOrder || 'asc');
    setPage(1);
  };
  const toggleSelect = (task) =>
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(task._id)) next.delete(task._id);
      else next.add(task._id);
      return next;
    });
  const stopSelecting = () => { setSelectMode(false); setSelectedIds(new Set()); };
  const selectedTasks = tasks.filter((t) => selectedIds.has(t._id));

  if (!currentWorkspace && !loading) {
    return (
      <EmptyState
        icon={FolderKanban}
        title="No Workspace Selected"
        description="Select or create a workspace to view and manage tasks."
      />
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      <SEO
        title={`${selectedTask && isDetailOpen ? `${selectedTask.title} | ` : ''}Tasks & Board | TaskFlow`}
        description="Collaborative visual workflow board, live timer, and 24-hour daily tasks."
      />

      {/* When a task detail is open: Hide task board/list and show ONLY task detail with back button */}
      {selectedTask && isDetailOpen ? (
        <div ref={detailSectionRef} className="animate-in fade-in slide-in-from-top-2 duration-150">
          <TaskDetailSection
            task={selectedTask}
            showBackButton={true}
            backLabel="Back to Tasks"
            onClose={() => {
              setIsDetailOpen(false);
              setSelectedTask(null);
            }}
            workspaceMembers={members}
            onUpdated={handleTaskUpdated}
            onDeleted={handleTaskDeleted}
          />
        </div>
      ) : (
        <>
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight dark:text-slate-100">
              Tasks & Workflow Board
            </h1>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800">
              {pagination.total || tasks.length}{' '}
              {(pagination.total || tasks.length) === 1 ? 'task' : 'tasks'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 dark:text-slate-400">
            Search, filter, prioritize, and drag deliverables in{' '}
            <strong className="text-slate-700 dark:text-slate-300">{currentWorkspace?.name}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* View Mode Switcher (Board vs List vs Calendar) */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 dark:bg-slate-800 dark:border-slate-800">
            <button
              onClick={() => setViewMode('board')}
              className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] rounded-lg text-xs font-bold transition-all ${
                viewMode === 'board'
                  ? 'bg-white text-indigo-600 shadow-2xs dark:bg-slate-900 dark:text-indigo-400'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
              }`}
              title="Visual Task Board View"
            >
              <Kanban className="w-3.5 h-3.5" />
              <span>Board</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] rounded-lg text-xs font-bold transition-all ${
                viewMode === 'list'
                  ? 'bg-white text-indigo-600 shadow-2xs dark:bg-slate-900 dark:text-indigo-400'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
              }`}
              title="List & Table View"
            >
              <ListIcon className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] rounded-lg text-xs font-bold transition-all ${
                viewMode === 'calendar'
                  ? 'bg-white text-indigo-600 shadow-2xs dark:bg-slate-900 dark:text-indigo-400'
                  : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
              }`}
              title="Monthly Calendar View"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Calendar</span>
            </button>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={fetchTasks}
            leftIcon={RefreshCw}
            disabled={loading}
          >
            Refresh
          </Button>
          {!user?.isSuperAdmin && viewMode === 'board' && (
            <Button variant="outline" size="sm" onClick={() => (selectMode ? stopSelecting() : setSelectMode(true))} aria-pressed={selectMode}>
              {selectMode ? WORK_TEXT.doneSelecting : WORK_TEXT.select}
            </Button>
          )}
          {canAddAny && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => handleOpenCreate('todo')}
              leftIcon={Plus}
            >
              New Task
            </Button>
          )}
        </div>
      </div>

      {/* Advanced Filter, Search, and Sorting Bar (Milestone 9) */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs space-y-3 sm:space-y-0 sm:flex sm:items-center sm:gap-3 dark:bg-slate-900 dark:border-slate-800/80">
        {/* Search input with debouncing */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search tasks, descriptions, or #labels..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full min-h-[44px] text-xs font-medium pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all dark:bg-slate-800/60 dark:border-slate-800 dark:focus:bg-slate-900"
          />
        </div>

        {/* Project Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedProject}
            onChange={(e) => {
              setSelectedProject(e.target.value);
              setPage(1);
            }}
            className="min-h-[44px] text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all max-w-[160px] truncate dark:bg-slate-800/60 dark:border-slate-800 dark:focus:bg-slate-900"
          >
            <option value="all">All Projects</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>

          {/* Priority Filter */}
          <select
            value={selectedPriority}
            onChange={(e) => {
              setSelectedPriority(e.target.value);
              setPage(1);
            }}
            className="min-h-[44px] text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all dark:bg-slate-800/60 dark:border-slate-800 dark:focus:bg-slate-900"
          >
            <option value="all">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>

          {/* Status Filter in List View */}
          {viewMode === 'list' && (
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setPage(1);
              }}
              className="min-h-[44px] text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all dark:bg-slate-800/60 dark:border-slate-800 dark:focus:bg-slate-900"
            >
              <option value="all">All Statuses</option>
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="in-review">Waiting for review</option>
              <option value="done">Done</option>
            </select>
          )}

          {/* My Tasks Toggle */}
          <button
            onClick={() => {
              setOnlyMyTasks(!onlyMyTasks);
              setPage(1);
            }}
            className={`px-3 py-2 min-h-[44px] rounded-xl text-xs font-bold transition-all border cursor-pointer ${
              onlyMyTasks
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:bg-slate-800/60 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100'
            }`}
            title="Filter deliverables assigned to you"
          >
            Assigned to Me
          </button>

          <ViewsMenu workspaceId={currentWorkspace?._id} currentFilters={currentFilters} hasFilters={hasActiveFilters} onApply={applyView} readOnly={Boolean(user?.isSuperAdmin)} />

          {(overdueOnly || dueThisWeek || waitingForMyReview) && (
            <span className="text-[11px] font-bold text-indigo-700 px-2 dark:text-indigo-300" aria-live="polite">
              {[overdueOnly && 'Overdue', dueThisWeek && 'Due this week', waitingForMyReview && 'Waiting for my review'].filter(Boolean).join(' · ')}
            </span>
          )}

          <label className="inline-flex items-center gap-2 min-h-[44px] text-xs font-semibold text-slate-700 cursor-pointer dark:text-slate-300">
            <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} className="w-4 h-4 rounded text-indigo-600 dark:text-indigo-400" />
            {WORK_TEXT.showArchived}
          </label>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleResetFilters}
              className="text-xs text-indigo-600 font-semibold dark:text-indigo-400"
            >
              Reset Filters
            </Button>
          )}
        </div>
      </div>

      {selectMode && (
        <>
          <div className="h-40" aria-hidden="true" />
          <BulkBar
            selected={selectedTasks}
            members={members}
            onDone={() => { setSelectedIds(new Set()); fetchTasks(); }}
            onCancel={stopSelecting}
          />
        </>
      )}

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main View Area */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-slate-50/70 rounded-3xl border border-slate-200/70 p-4 space-y-4 dark:bg-slate-800/60 dark:border-slate-800/70"
            >
              <Skeleton className="h-6 w-24 rounded-lg" />
              <Skeleton className="h-28 rounded-2xl" />
              <Skeleton className="h-28 rounded-2xl" />
            </div>
          ))}
        </div>
      ) : viewMode === 'board' ? (
        /* TASK BOARD VIEW */
        <>
        {tasks.length === 0 && !debouncedSearch && selectedPriority === 'all' && selectedStatus === 'all' && !onlyMyTasks && !user?.isSuperAdmin && (
          <div className="mb-5">
            <EmptyState
              icon={CheckSquare}
              title="No tasks here yet"
              description="A task is one piece of work. Add the first one and drag it across the board as the work moves forward."
              actionLabel="Add your first task"
              onAction={() => handleOpenCreate('todo')}
            />
          </div>
        )}
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div data-tour="board" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-start">
            {COLUMNS.map((column) => (
              <KanbanColumn
                key={column.id}
                column={column}
                tasks={tasksByColumn[column.id] || []}
                onTaskClick={handleTaskClick}
                onAddTask={canAddAny ? handleOpenCreate : null}
                onMoveTask={user?.isSuperAdmin ? null : handleMoveTask}
                allColumns={COLUMNS}
                selectMode={selectMode}
                selectedIds={selectedIds}
                onToggleSelect={toggleSelect}
              />
            ))}
          </div>

          <DragOverlay>
            {activeTask ? (
              <TaskCard
                task={activeTask}
                isOverlay={true}
              />
            ) : null}
          </DragOverlay>
        </DndContext>
        </>
      ) : viewMode === 'list' ? (
        /* LIST & TABLE VIEW (Milestone 9) */
        <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-2xs dark:bg-slate-900 dark:border-slate-800/80">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider dark:bg-slate-800/60 dark:border-slate-800 dark:text-slate-400">
                  <th
                    className="p-4 cursor-pointer hover:text-slate-800 transition-colors dark:hover:text-slate-100"
                    onClick={() => handleSort('title')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Task Title</span>
                      {sortBy === 'title' ? (
                        sortOrder === 'asc' ? (
                          <ArrowUp className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                        ) : (
                          <ArrowDown className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                        )
                      ) : (
                        <ArrowUpDown className="w-3.5 h-3.5 text-slate-300" />
                      )}
                    </div>
                  </th>
                  <th className="p-4">Project</th>
                  <th
                    className="p-4 cursor-pointer hover:text-slate-800 transition-colors dark:hover:text-slate-100"
                    onClick={() => handleSort('status')}
                  >
                    Status
                  </th>
                  <th
                    className="p-4 cursor-pointer hover:text-slate-800 transition-colors dark:hover:text-slate-100"
                    onClick={() => handleSort('priority')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Priority</span>
                      {sortBy === 'priority' ? (
                        sortOrder === 'asc' ? (
                          <ArrowUp className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                        ) : (
                          <ArrowDown className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                        )
                      ) : (
                        <ArrowUpDown className="w-3.5 h-3.5 text-slate-300" />
                      )}
                    </div>
                  </th>
                  <th
                    className="p-4 cursor-pointer hover:text-slate-800 transition-colors dark:hover:text-slate-100"
                    onClick={() => handleSort('dueDate')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Due Date</span>
                      {sortBy === 'dueDate' ? (
                        sortOrder === 'asc' ? (
                          <ArrowUp className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                        ) : (
                          <ArrowDown className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                        )
                      ) : (
                        <ArrowUpDown className="w-3.5 h-3.5 text-slate-300" />
                      )}
                    </div>
                  </th>
                  <th className="p-4">Assignees</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {tasks.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-12 text-center text-slate-400">
                      <CheckSquare className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                      <p className="font-semibold text-slate-600 dark:text-slate-300">
                        {debouncedSearch || selectedPriority !== 'all' || selectedStatus !== 'all' || onlyMyTasks
                          ? 'No tasks match your search or filters.'
                          : 'No tasks here yet.'}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5 dark:text-slate-400">
                        {debouncedSearch || selectedPriority !== 'all' || selectedStatus !== 'all' || onlyMyTasks
                          ? 'Clear the search or the filters to see everything again.'
                          : 'A task is one piece of work. Add the first one.'}
                      </p>
                      {!user?.isSuperAdmin && !(debouncedSearch || selectedPriority !== 'all' || selectedStatus !== 'all' || onlyMyTasks) && (
                        <div className="mt-4">
                          <Button variant="primary" size="md" onClick={() => handleOpenCreate('todo')} leftIcon={Plus}>
                            Add your first task
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ) : (
                  tasks.map((task) => {
                    const isOverdue =
                      task.dueDate &&
                      new Date(task.dueDate) < new Date() &&
                      task.status !== 'done';

                    return (
                      <tr
                        key={task._id}
                        className="hover:bg-slate-50/70 transition-colors cursor-pointer group dark:hover:bg-slate-800/60"
                        onClick={() => handleTaskClick(task)}
                      >
                        {/* Title & Description */}
                        <td className="p-4 max-w-xs">
                          <p className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors truncate dark:text-slate-100 dark:group-hover:text-indigo-400">
                            {task.title}
                          </p>
                          {task.description && (
                            <p className="text-[11px] text-slate-400 truncate mt-0.5">
                              {task.description}
                            </p>
                          )}
                          {task.labels && task.labels.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {task.labels.map((l, idx) => (
                                <span
                                  key={idx}
                                  className="text-[9px] font-semibold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded dark:text-indigo-400 dark:bg-indigo-950/40"
                                >
                                  #{l}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>

                        {/* Project */}
                        <td className="p-4">
                          {task.projectId?.name ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200/60 rounded-md px-2 py-0.5 dark:text-slate-300 dark:bg-slate-800/60 dark:border-slate-800/60">
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{
                                  backgroundColor:
                                    task.projectId.color || '#6366f1',
                                }}
                              />
                              <span className="truncate max-w-[120px]">
                                {task.projectId.name}
                              </span>
                            </span>
                          ) : (
                            <span className="text-slate-400 text-xs">—</span>
                          )}
                        </td>

                        {/* Status */}
                        <td className="p-4">
                          <Badge variant={task.status} size="sm">
                            {task.status}
                          </Badge>
                        </td>

                        {/* Priority */}
                        <td className="p-4">
                          <Badge variant={task.priority} size="sm">
                            {task.priority}
                          </Badge>
                        </td>

                        {/* Due Date */}
                        <td className="p-4">
                          {task.dueDate ? (
                            <span
                              className={`inline-flex items-center gap-1 font-medium ${
                                isOverdue
                                  ? 'text-rose-600 font-bold dark:text-rose-400'
                                  : 'text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>

                        {/* Assignees */}
                        <td className="p-4">
                          <div className="flex items-center -space-x-1.5">
                            {task.assigneeIds && task.assigneeIds.length > 0 ? (
                              task.assigneeIds.slice(0, 3).map((a) => (
                                <Avatar
                                  key={a._id || a}
                                  name={a.name || 'Member'}
                                  src={a.avatar}
                                  size="xs"
                                  className="ring-2 ring-white dark:ring-slate-800"
                                />
                              ))
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="p-4 text-right">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleTaskClick(task);
                            }}
                            className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-colors dark:hover:text-indigo-400 dark:hover:bg-slate-800"
                            title="Edit task"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls Bar (Milestone 9) */}
          <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 font-medium dark:bg-slate-800/60 dark:border-slate-800 dark:text-slate-400">
            <div className="flex items-center gap-3">
              <span>
                Showing{' '}
                <strong className="text-slate-800 dark:text-slate-100">
                  {tasks.length > 0 ? (page - 1) * limit + 1 : 0}
                </strong>{' '}
                to{' '}
                <strong className="text-slate-800 dark:text-slate-100">
                  {Math.min(page * limit, pagination.total || tasks.length)}
                </strong>{' '}
                of{' '}
                <strong className="text-slate-800 dark:text-slate-100">
                  {pagination.total || tasks.length}
                </strong>{' '}
                tasks
              </span>

              {/* Items per page dropdown */}
              <select
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
                className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs focus:outline-hidden dark:bg-slate-900 dark:border-slate-800"
              >
                <option value={10}>10 per page</option>
                <option value={20}>20 per page</option>
                <option value={50}>50 per page</option>
              </select>
            </div>

            {/* Pagination navigation buttons */}
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={!pagination.hasPrevPage}
                leftIcon={ChevronLeft}
              >
                Previous
              </Button>

              <span className="px-3 py-1 text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-lg dark:text-slate-300 dark:bg-slate-900 dark:border-slate-800">
                Page {page} of {pagination.totalPages || 1}
              </span>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => p + 1)}
                disabled={!pagination.hasNextPage}
                rightIcon={ChevronRight}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      ) : (
        /* CALENDAR VIEW (Milestone 14) */
        <TaskCalendarView
          tasks={tasks}
          onTaskClick={handleTaskClick}
          onDayClick={canAddAny ? (dateStr) => handleOpenCreate('todo', dateStr) : undefined}
        />
      )}

          {/* Create Task Modal */}
          <CreateTaskModal
            isOpen={isCreateOpen}
            onClose={() => setIsCreateOpen(false)}
            projects={addableProjects}
            workspaceMembers={members}
            defaultStatus={createDefaultStatus}
            defaultProjectId={selectedProject !== 'all' && addableProjects.some((p) => p._id === selectedProject) ? selectedProject : ''}
            defaultDueDate={createDefaultDueDate}
            onCreated={handleTaskCreated}
          />
          <div role="status" aria-live="polite" className="sr-only">{moveNote}</div>
          <KanbanTour userId={user?._id} enabled={viewMode === 'board' && !loading && !user?.isSuperAdmin && !tutorialRunning} />
        </>
      )}
    </div>
  );
}
