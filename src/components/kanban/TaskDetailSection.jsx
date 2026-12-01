import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { useTaskPatchEvents } from '../../hooks/useTaskPatchEvents';
import { applyTaskEventToTask } from '../../utils/taskEvents';
import { useWorkspace } from '../../context/WorkspaceContext';
import { Button, Badge, Avatar } from '../ui';
import InfoTip from '../ui/InfoTip';
import { HELP_TIPS, reviewLabel } from '../../content/labels';
import Celebration from '../common/Celebration';
import {
  Calendar,
  CheckSquare,
  Square,
  Trash2,
  Tag,
  Users,
  Clock,
  AlertTriangle,
  FolderKanban,
  Save,
  MessageSquare,
  History,
  Send,
  Edit2,
  Check,
  X,
  Play,
  StopCircle,
  Zap,
  UserCheck,
  ThumbsUp,
  ThumbsDown,
  Shield,
  Layers,
  Flag,
  ArrowUpRight,
  CheckCircle,
  ArrowLeft,
  ChevronDown,
} from 'lucide-react';

export const TaskDetailSection = ({
  task,
  onClose,
  workspaceMembers = [],
  project: propProject,
  onUpdated,
  onDeleted,
  showBackButton = false,
  backLabel = 'Back to Tasks',
}) => {
  if (!task) return null;

  const { user } = useAuth();
  const { socket, joinTask, leaveTask } = useSocket();
  const { currentWorkspace, members } = useWorkspace();

  // Internal Task & Project State
  const [currentTask, setCurrentTask] = useState(task);
  const [projectData, setProjectData] = useState(propProject || task.projectId || null);

  // Tab State: 'details' | 'comments' | 'activities'
  const [activeTab, setActiveTab] = useState('details');

  // Form Fields
  const [title, setTitle] = useState(task.title || '');
  const [description, setDescription] = useState(task.description || '');
  const [status, setStatus] = useState(task.status || 'todo');
  const [priority, setPriority] = useState(task.priority || 'medium');
  const [dueDate, setDueDate] = useState(
    task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : ''
  );
  const [assigneeIds, setAssigneeIds] = useState(
    task.assigneeIds ? task.assigneeIds.map((a) => a._id || a) : []
  );
  const [labels, setLabels] = useState(task.labels || []);
  const [labelInput, setLabelInput] = useState('');
  const [subtasks, setSubtasks] = useState(task.subtasks || []);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  // Problem Flagging & Escalation System State
  const [flags, setFlags] = useState([]);
  const [activeFlag, setActiveFlag] = useState(null);
  const [loadingFlags, setLoadingFlags] = useState(false);
  const [showFlagModal, setShowFlagModal] = useState(false);
  const [flagReason, setFlagReason] = useState('');
  const [submittingFlag, setSubmittingFlag] = useState(false);

  // Supervisor Answer State
  const [supervisorAnswer, setSupervisorAnswer] = useState('');
  const [isCorrectSolution, setIsCorrectSolution] = useState(true);
  const [submittingSupervisorAnswer, setSubmittingSupervisorAnswer] = useState(false);

  // Escalation State
  const [showEscalateInput, setShowEscalateInput] = useState(false);
  const [escalationNote, setEscalationNote] = useState('');
  const [submittingEscalation, setSubmittingEscalation] = useState(false);

  // Owner Answer State
  const [ownerAnswer, setOwnerAnswer] = useState('');
  const [submittingOwnerAnswer, setSubmittingOwnerAnswer] = useState(false);
  const [resolvingFlag, setResolvingFlag] = useState(false);

  // Time Tracker State
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerLoading, setTimerLoading] = useState(false);

  // Supervisor Review State
  const [reviewLoading, setReviewLoading] = useState(false);
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [rejectionNote, setRejectionNote] = useState('');
  const [showCelebration, setShowCelebration] = useState(false);

  // Comments State
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loadingComments, setLoadingComments] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingContent, setEditingContent] = useState('');

  // Activities State
  const [activities, setActivities] = useState([]);
  const [loadingActivities, setLoadingActivities] = useState(false);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Sync state whenever task prop changes
  useEffect(() => {
    if (task) {
      setCurrentTask(task);
      setTitle(task.title || '');
      setDescription(task.description || '');
      setStatus(task.status || 'todo');
      setPriority(task.priority || 'medium');
      setDueDate(
        task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : ''
      );
      setAssigneeIds(
        task.assigneeIds ? task.assigneeIds.map((a) => a._id || a) : []
      );
      setLabels(task.labels || []);
      setSubtasks(task.subtasks || []);
      setConfirmDelete(false);
      setError('');
      setShowRejectInput(false);
      setRejectionNote('');
      setEditingCommentId(null);
    }
  }, [task]);

  // Fetch project info if not already fully populated
  useEffect(() => {
    const projId = task?.projectId?._id || task?.projectId;
    if (projId && (!projectData || !projectData.name)) {
      api.get(`/projects/${projId}`)
        .then((res) => {
          setProjectData(res.data.data.project);
        })
        .catch(() => {});
    }
  }, [task?.projectId, projectData]);

  // Live review / timer changes for the task being viewed
  useTaskPatchEvents((payload) => {
    setCurrentTask((prev) => applyTaskEventToTask(prev, payload));
  });

  // Active Timer for current user
  const activeTimer = currentTask?.activeTimers?.find(
    (t) => (t.userId?._id || t.userId) === user?._id
  );

  // Live timer interval
  useEffect(() => {
    if (!activeTimer) {
      setElapsedSeconds(0);
      return;
    }
    const start = new Date(activeTimer.startedAt).getTime();
    const updateElapsed = () => {
      const diff = Math.max(0, Math.floor((Date.now() - start) / 1000));
      setElapsedSeconds(diff);
    };
    updateElapsed();
    const interval = setInterval(updateElapsed, 1000);
    return () => clearInterval(interval);
  }, [activeTimer]);

  const formatDuration = (totalSec = 0) => {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    if (h > 0) return `${h}h ${m}m ${s}s`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  };

  // Timer controls
  const handleStartTimer = async () => {
    try {
      setTimerLoading(true);
      setError('');
      const res = await api.post(`/tasks/${currentTask._id}/timer/start`);
      setCurrentTask(res.data.data.task);
      if (onUpdated) onUpdated(res.data.data.task);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to start timer');
    } finally {
      setTimerLoading(false);
    }
  };

  const handleStopTimer = async () => {
    try {
      setTimerLoading(true);
      setError('');
      const res = await api.post(`/tasks/${currentTask._id}/timer/stop`);
      setCurrentTask(res.data.data.task);
      if (onUpdated) onUpdated(res.data.data.task);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to stop timer');
    } finally {
      setTimerLoading(false);
    }
  };

  // Supervisor & Workspace Leadership identification
  const isSupervisor =
    projectData?.supervisorId?._id === user?._id ||
    projectData?.supervisorId === user?._id ||
    projectData?.createdBy?._id === user?._id ||
    user?.isSuperAdmin;

  const currentMember = members?.find(
    (m) => (m.user?._id || m.user) === user?._id
  );
  const isWorkspaceOwner =
    currentMember?.role === 'owner' ||
    currentWorkspace?.ownerId === user?._id ||
    currentWorkspace?.createdBy === user?._id ||
    user?.accountType === 'owner';

  // Fetch problem flags for this task
  const fetchFlags = async () => {
    if (!currentTask?._id) return;
    try {
      setLoadingFlags(true);
      const res = await api.get(`/tasks/${currentTask._id}/flags`);
      const fetchedFlags = res.data.data.flags || [];
      setFlags(fetchedFlags);
      const openFlag = fetchedFlags.find((f) => f.status !== 'resolved');
      setActiveFlag(openFlag || null);
    } catch (err) {
      console.error('Failed to fetch task problem flags:', err);
    } finally {
      setLoadingFlags(false);
    }
  };

  useEffect(() => {
    fetchFlags();
  }, [currentTask?._id]);

  // Socket sync for real-time problem flags
  useEffect(() => {
    if (!socket || !currentTask?._id) return;

    const handleProblemFlagged = (data) => {
      if (data.taskId === currentTask._id) {
        setActiveFlag(data.flag);
        setFlags((prev) => [data.flag, ...prev.filter((f) => f._id !== data.flag?._id)]);
        setCurrentTask((prev) => ({ ...prev, isFlagged: true }));
      }
    };

    const handleProblemAnswered = (data) => {
      if (data.flag?.taskId === currentTask._id || data.flag?._id === activeFlag?._id) {
        setActiveFlag(data.flag);
        setFlags((prev) => prev.map((f) => (f._id === data.flag._id ? data.flag : f)));
      }
    };

    const handleProblemEscalated = (data) => {
      if (data.flag?.taskId === currentTask._id || data.flag?._id === activeFlag?._id) {
        setActiveFlag(data.flag);
        setFlags((prev) => prev.map((f) => (f._id === data.flag._id ? data.flag : f)));
      }
    };

    const handleProblemOwnerAnswered = (data) => {
      if (data.flag?.taskId === currentTask._id || data.flag?._id === activeFlag?._id) {
        setActiveFlag(data.flag);
        setFlags((prev) => prev.map((f) => (f._id === data.flag._id ? data.flag : f)));
      }
    };

    const handleProblemResolved = (data) => {
      if (data.taskId === currentTask._id) {
        setActiveFlag(null);
        if (data.flag) {
          setFlags((prev) => prev.map((f) => (f._id === data.flag._id ? data.flag : f)));
        }
        setCurrentTask((prev) => ({ ...prev, isFlagged: false }));
      }
    };

    socket.on('task:problem_flagged', handleProblemFlagged);
    socket.on('task:problem_answered', handleProblemAnswered);
    socket.on('task:problem_escalated', handleProblemEscalated);
    socket.on('task:problem_owner_answered', handleProblemOwnerAnswered);
    socket.on('task:problem_resolved', handleProblemResolved);

    return () => {
      socket.off('task:problem_flagged', handleProblemFlagged);
      socket.off('task:problem_answered', handleProblemAnswered);
      socket.off('task:problem_escalated', handleProblemEscalated);
      socket.off('task:problem_owner_answered', handleProblemOwnerAnswered);
      socket.off('task:problem_resolved', handleProblemResolved);
    };
  }, [socket, currentTask?._id, activeFlag?._id]);

  // Problem Flag Actions
  const handleFlagProblem = async (e) => {
    e?.preventDefault();
    if (!flagReason.trim()) {
      setError('Please provide a clear reason for flagging this problem.');
      return;
    }
    try {
      setSubmittingFlag(true);
      setError('');
      const res = await api.post(`/tasks/${currentTask._id}/flag`, {
        reason: flagReason.trim(),
      });
      const newFlag = res.data.data.flag;
      setActiveFlag(newFlag);
      setFlags((prev) => [newFlag, ...prev]);
      setCurrentTask((prev) => ({
        ...prev,
        isFlagged: true,
        activeProblemFlagId: newFlag._id,
      }));
      setShowFlagModal(false);
      setFlagReason('');
      if (onUpdated) {
        onUpdated({
          ...currentTask,
          isFlagged: true,
          activeProblemFlagId: newFlag._id,
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to flag problem');
    } finally {
      setSubmittingFlag(false);
    }
  };

  const handleSupervisorAnswer = async () => {
    if (!supervisorAnswer.trim()) {
      setError('Please provide a solution or guidance answer.');
      return;
    }
    if (!activeFlag?._id) return;
    try {
      setSubmittingSupervisorAnswer(true);
      setError('');
      const res = await api.post(`/flags/${activeFlag._id}/supervisor-answer`, {
        answer: supervisorAnswer.trim(),
        isCorrectSolution,
      });
      const updatedFlag = res.data.data.flag;
      setActiveFlag(updatedFlag);
      setFlags((prev) =>
        prev.map((f) => (f._id === updatedFlag._id ? updatedFlag : f))
      );
      setSupervisorAnswer('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record supervisor solution');
    } finally {
      setSubmittingSupervisorAnswer(false);
    }
  };

  const handleEscalateToOwner = async () => {
    if (!activeFlag?._id) return;
    try {
      setSubmittingEscalation(true);
      setError('');
      const res = await api.post(`/flags/${activeFlag._id}/escalate`, {
        escalationNote: escalationNote.trim(),
      });
      const updatedFlag = res.data.data.flag;
      setActiveFlag(updatedFlag);
      setFlags((prev) =>
        prev.map((f) => (f._id === updatedFlag._id ? updatedFlag : f))
      );
      setShowEscalateInput(false);
      setEscalationNote('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to escalate problem to owner');
    } finally {
      setSubmittingEscalation(false);
    }
  };

  const handleOwnerAnswer = async () => {
    if (!ownerAnswer.trim()) {
      setError('Please provide an authoritative owner resolution.');
      return;
    }
    if (!activeFlag?._id) return;
    try {
      setSubmittingOwnerAnswer(true);
      setError('');
      const res = await api.post(`/flags/${activeFlag._id}/owner-answer`, {
        answer: ownerAnswer.trim(),
      });
      const updatedFlag = res.data.data.flag;
      setActiveFlag(updatedFlag);
      setFlags((prev) =>
        prev.map((f) => (f._id === updatedFlag._id ? updatedFlag : f))
      );
      setOwnerAnswer('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit owner resolution');
    } finally {
      setSubmittingOwnerAnswer(false);
    }
  };

  const handleResolveFlag = async () => {
    if (!activeFlag?._id) return;
    try {
      setResolvingFlag(true);
      setError('');
      const res = await api.patch(`/flags/${activeFlag._id}/resolve`);
      const resolvedFlag = res.data.data.flag;
      setActiveFlag(null);
      setFlags((prev) =>
        prev.map((f) => (f._id === resolvedFlag._id ? resolvedFlag : f))
      );
      setCurrentTask((prev) => ({
        ...prev,
        isFlagged: false,
        activeProblemFlagId: null,
      }));
      if (onUpdated) {
        onUpdated({
          ...currentTask,
          isFlagged: false,
          activeProblemFlagId: null,
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to mark problem as resolved');
    } finally {
      setResolvingFlag(false);
    }
  };

  const handleSubmitForReview = async () => {
    try {
      setReviewLoading(true);
      setError('');
      const res = await api.post(`/tasks/${currentTask._id}/submit-review`);
      setCurrentTask(res.data.data.task);
      setStatus(res.data.data.task.status);
      if (onUpdated) onUpdated(res.data.data.task);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit task for review');
    } finally {
      setReviewLoading(false);
    }
  };

  const handlePassReview = async () => {
    try {
      setReviewLoading(true);
      setError('');
      const res = await api.patch(`/tasks/${currentTask._id}/review/pass`);
      setCurrentTask(res.data.data.task);
      setStatus(res.data.data.task.status);
      setShowCelebration(true);
      if (onUpdated) onUpdated(res.data.data.task);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to approve task');
    } finally {
      setReviewLoading(false);
    }
  };

  const handleRejectReview = async () => {
    if (!rejectionNote.trim()) {
      setError('Please provide feedback explaining what needs revision.');
      return;
    }
    try {
      setReviewLoading(true);
      setError('');
      const res = await api.patch(`/tasks/${currentTask._id}/review/reject`, {
        note: rejectionNote.trim(),
      });
      setCurrentTask(res.data.data.task);
      setStatus(res.data.data.task.status);
      setShowRejectInput(false);
      setRejectionNote('');
      if (onUpdated) onUpdated(res.data.data.task);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reject review');
    } finally {
      setReviewLoading(false);
    }
  };

  // Comments Fetching
  const fetchComments = async () => {
    try {
      setLoadingComments(true);
      const res = await api.get(`/tasks/${currentTask._id}/comments`);
      setComments(res.data.data.comments || []);
    } catch (err) {
      console.error('Failed to load comments:', err);
    } finally {
      setLoadingComments(false);
    }
  };

  const fetchActivities = async () => {
    try {
      setLoadingActivities(true);
      const res = await api.get(`/tasks/${currentTask._id}/activities`);
      setActivities(res.data.data.activities || []);
    } catch (err) {
      console.error('Failed to load activities:', err);
    } finally {
      setLoadingActivities(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'comments') fetchComments();
    if (activeTab === 'activities') fetchActivities();
  }, [activeTab, currentTask._id]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      setSubmittingComment(true);
      const res = await api.post(`/tasks/${currentTask._id}/comments`, {
        content: newComment.trim(),
      });
      setComments((prev) => [...prev, res.data.data.comment]);
      setNewComment('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post comment');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');
      const res = await api.patch(`/tasks/${currentTask._id}`, {
        title,
        description,
        status,
        priority,
        dueDate: dueDate || null,
        assigneeIds,
        labels,
        subtasks,
      });
      setCurrentTask(res.data.data.task);
      if (onUpdated) onUpdated(res.data.data.task);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await api.delete(`/tasks/${currentTask._id}`);
      if (onDeleted) onDeleted(currentTask._id);
      if (onClose) onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete task');
      setDeleting(false);
    }
  };

  const toggleSubtask = (index) => {
    const updated = subtasks.map((st, idx) =>
      idx === index ? { ...st, completed: !st.completed } : st
    );
    setSubtasks(updated);
  };

  const addSubtask = (e) => {
    e?.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    setSubtasks((prev) => [
      ...prev,
      { title: newSubtaskTitle.trim(), completed: false },
    ]);
    setNewSubtaskTitle('');
  };

  const removeSubtask = (index) => {
    setSubtasks((prev) => prev.filter((_, idx) => idx !== index));
  };

  const toggleAssignee = (userId) => {
    setAssigneeIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xl space-y-6 transition-all animate-in fade-in slide-in-from-top-2 duration-150">
      {showCelebration && (
        <Celebration onComplete={() => setShowCelebration(false)} />
      )}

      {/* Top Header / Back Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3 min-w-0">
          {showBackButton && (
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              leftIcon={ArrowLeft}
              className="font-bold text-slate-700 dark:text-slate-200 shrink-0 shadow-2xs"
            >
              {backLabel}
            </Button>
          )}

          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
                Task Details
              </span>
              {projectData?.name && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-800 flex items-center gap-1">
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: projectData.color || '#6366f1' }}
                  />
                  <span className="truncate max-w-[140px]">{projectData.name}</span>
                </span>
              )}
              <Badge variant={status} size="sm">
                {status}
              </Badge>
              <Badge variant={priority} size="sm">
                {priority}
              </Badge>
            </div>
            <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 tracking-tight truncate">
              {currentTask.title}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
          {!currentTask.isFlagged && !activeFlag && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFlagModal(!showFlagModal)}
              className="text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-bold"
              leftIcon={AlertTriangle}
            >
              Flag a Problem
            </Button>
          )}

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            title="Close details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Team Member Flag a Problem Input Prompt */}
      {showFlagModal && (
        <div className="p-4 rounded-2xl bg-rose-50/90 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-rose-800 dark:text-rose-200 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              Report Task Blocker / Problem to Supervisor
            </label>
            <button
              onClick={() => setShowFlagModal(false)}
              className="text-rose-400 hover:text-rose-600 dark:hover:text-rose-200 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[11px] text-rose-700/80 dark:text-rose-300/80">
            Explain the exact difficulty, technical obstacle, or question preventing you from finishing this deliverable. The Project Supervisor will be immediately notified.
          </p>
          <textarea
            value={flagReason}
            onChange={(e) => setFlagReason(e.target.value)}
            placeholder="Describe the issue or what guidance you need..."
            rows={3}
            className="w-full p-3 rounded-xl border border-rose-200 dark:border-rose-800 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowFlagModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={handleFlagProblem}
              isLoading={submittingFlag}
              leftIcon={AlertTriangle}
              className="font-bold"
            >
              Send Problem to Supervisor
            </Button>
          </div>
        </div>
      )}

      {/* Active Blocker Resolution & Guidance Engine */}
      {(currentTask.isFlagged || activeFlag) && (
        <div className="p-5 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border-2 border-rose-300 dark:border-rose-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-rose-200/80 dark:border-rose-900/50">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-rose-600 text-white shadow-xs shrink-0">
                <AlertTriangle className="w-4 h-4 animate-bounce" />
              </span>
              <div>
                <h4 className="text-sm font-black text-rose-900 dark:text-rose-100 flex flex-wrap items-center gap-2">
                  Task Blocker Reported
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-900/60 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-800">
                    {activeFlag?.status === 'supervisor_answered'
                      ? 'Guidance Provided'
                      : activeFlag?.status === 'escalated_to_owner'
                      ? 'Escalated to Owner'
                      : activeFlag?.status === 'owner_answered'
                      ? 'Owner Resolution Given'
                      : 'Awaiting Supervisor'}
                  </span>
                </h4>
                <p className="text-[11px] text-rose-700 dark:text-rose-300">
                  Flagged by {activeFlag?.flaggedBy?.name || 'Team Member'} {activeFlag?.createdAt && `on ${new Date(activeFlag.createdAt).toLocaleDateString()}`}
                </p>
              </div>
            </div>

            {/* Resolve button available to supervisor, author, or owner */}
            {(isSupervisor || isWorkspaceOwner || activeFlag?.flaggedBy?._id === user?._id || activeFlag?.flaggedBy === user?._id) && (
              <Button
                variant="primary"
                size="sm"
                onClick={handleResolveFlag}
                isLoading={resolvingFlag}
                leftIcon={CheckCircle}
                className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs border-none font-bold w-full sm:w-auto"
              >
                Mark as Resolved & Unblock
              </Button>
            )}
          </div>

          {/* Problem Description */}
          <div className="bg-white/90 dark:bg-slate-900/90 p-3.5 rounded-xl border border-rose-200/80 dark:border-rose-800/60 text-xs space-y-1">
            <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">
              Reported Blocker Reason:
            </span>
            <p className="text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
              "{activeFlag?.reason || 'No description provided'}"
            </p>
          </div>

          {/* Supervisor Guidance Section */}
          {activeFlag?.supervisorResponse ? (
            <div className="p-3.5 rounded-xl bg-purple-50/80 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 text-xs space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-purple-900 dark:text-purple-200 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  Supervisor Guidance ({activeFlag.supervisorAnsweredBy?.name || 'Project Supervisor'})
                </span>
                {activeFlag.isSupervisorVerified && (
                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1 dark:bg-emerald-900/40 dark:text-emerald-300 dark:border-emerald-700">
                    ✓ Verified Solution
                  </span>
                )}
              </div>
              <p className="text-purple-950 dark:text-purple-100 leading-relaxed pl-5">
                "{activeFlag.supervisorResponse}"
              </p>
            </div>
          ) : (
            isSupervisor && (
              <div className="p-4 rounded-xl bg-purple-50/70 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 space-y-3">
                <label className="text-xs font-bold text-purple-900 dark:text-purple-200 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  Supervisor Guidance & Solution
                </label>
                <textarea
                  value={supervisorAnswer}
                  onChange={(e) => setSupervisorAnswer(e.target.value)}
                  placeholder="Explain how the team member should resolve this problem or provide technical instructions..."
                  rows={2}
                  className="w-full p-3 rounded-xl border border-purple-200 dark:border-purple-800 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-purple-900 dark:text-purple-200 font-semibold">
                    <input
                      type="checkbox"
                      checked={isCorrectSolution}
                      onChange={(e) => setIsCorrectSolution(e.target.checked)}
                      className="rounded text-purple-600 focus:ring-purple-500 cursor-pointer w-4 h-4 dark:text-purple-400"
                    />
                    <span>Mark that correct answer / verified solution is given</span>
                  </label>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowEscalateInput(!showEscalateInput)}
                      className="text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/30 font-semibold"
                      leftIcon={ArrowUpRight}
                    >
                      Escalate to Owner
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleSupervisorAnswer}
                      isLoading={submittingSupervisorAnswer}
                      className="font-semibold"
                    >
                      Send Guidance to Team Member
                    </Button>
                  </div>
                </div>
              </div>
            )
          )}

          {/* Supervisor Escalation Input (if supervisor chooses to escalate) */}
          {showEscalateInput && (
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-2.5 animate-in fade-in duration-150">
              <label className="text-xs font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                <ArrowUpRight className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                Escalate Problem to Workspace Owner
              </label>
              <textarea
                value={escalationNote}
                onChange={(e) => setEscalationNote(e.target.value)}
                placeholder="Explain why this problem requires Workspace Owner intervention or decision..."
                rows={2}
                className="w-full p-3 rounded-xl border border-amber-200 dark:border-amber-800 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <div className="flex justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowEscalateInput(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleEscalateToOwner}
                  isLoading={submittingEscalation}
                  className="bg-amber-600 hover:bg-amber-700 text-white shadow-xs border-none font-semibold"
                >
                  Confirm Escalation to Owner
                </Button>
              </div>
            </div>
          )}

          {/* Escalation Status & Owner Response */}
          {activeFlag?.escalatedToOwner && (
            <div className="p-4 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs space-y-2">
              <span className="font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                <ArrowUpRight className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                Escalated to Workspace Owner
              </span>
              {activeFlag.escalationNote && (
                <p className="text-amber-800 dark:text-amber-300 italic pl-5">
                  Supervisor note: "{activeFlag.escalationNote}"
                </p>
              )}

              {activeFlag.ownerResponse ? (
                <div className="mt-2 p-3.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 space-y-1">
                  <span className="font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1">
                    👑 Workspace Owner Resolution ({activeFlag.ownerAnsweredBy?.name || 'Owner'}):
                  </span>
                  <p className="text-slate-800 dark:text-slate-100 leading-relaxed pl-5">
                    "{activeFlag.ownerResponse}"
                  </p>
                </div>
              ) : (
                isWorkspaceOwner && (
                  <div className="mt-2 space-y-2 pt-2 border-t border-amber-200 dark:border-amber-800">
                    <label className="font-bold text-amber-900 dark:text-amber-100 block">
                      Provide Owner Resolution:
                    </label>
                    <textarea
                      value={ownerAnswer}
                      onChange={(e) => setOwnerAnswer(e.target.value)}
                      placeholder="Authoritative instruction or resolution from Workspace Owner..."
                      rows={2}
                      className="w-full p-3 rounded-xl border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    <div className="flex justify-end">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={handleOwnerAnswer}
                        isLoading={submittingOwnerAnswer}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
                      >
                        Submit Owner Resolution
                      </Button>
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      )}

      {/* Project Team & Supervisor Section */}
      <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            Project Team & Leadership
          </h3>
          <span className="text-[11px] text-slate-400 dark:text-slate-400 font-medium">
            Assigned to project
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {/* Supervisor Card */}
          <div className="p-3 rounded-xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200/80 dark:border-purple-800/60 flex items-center gap-3">
            <div className="relative shrink-0">
              <Avatar
                name={projectData?.supervisorId?.name || 'Project Supervisor'}
                size="md"
              />
              <span className="absolute -bottom-1 -right-1 p-0.5 rounded-full bg-purple-600 text-white shadow-xs">
                <Shield className="w-2.5 h-2.5" />
              </span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-900 dark:text-slate-100 truncate">
                  {projectData?.supervisorId?.name || 'Assigned Lead'}
                </span>
                <span className="text-[9px] font-black uppercase tracking-wider bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-purple-200 px-1.5 py-0.2 rounded-full">
                  Supervisor 🛡️
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {projectData?.supervisorId?.email || 'Project Inspector'}
              </p>
            </div>
          </div>

          {/* Assigned Team Members for this Task */}
          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-1.5">
            <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
              <UserCheck className="w-3 h-3 text-indigo-500" />
              Task Assignees ({currentTask.assigneeIds?.length || 0})
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {currentTask.assigneeIds?.length > 0 ? (
                currentTask.assigneeIds.map((assignee) => (
                  <div
                    key={assignee._id || assignee}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300"
                  >
                    <Avatar name={assignee.name || 'Member'} size="xs" />
                    <span>{assignee.name || 'Team Member'}</span>
                  </div>
                ))
              ) : (
                <span className="text-[11px] text-slate-400 italic">
                  No assignees assigned yet
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Live Timer & Supervisor Review Action Dock */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Timer Box */}
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-indigo-500" />
              Time Logged
            </span>
            <p className="text-sm font-black text-slate-800 dark:text-slate-200">
              {formatDuration(
                (currentTask.totalDurationSeconds || 0) + elapsedSeconds
              )}
              {activeTimer && (
                <span className="ml-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 animate-pulse">
                  ● Running ({formatDuration(elapsedSeconds)})
                </span>
              )}
            </p>
          </div>

          <div className="shrink-0">
            {activeTimer ? (
              <Button
                variant="danger"
                size="sm"
                onClick={handleStopTimer}
                isLoading={timerLoading}
                leftIcon={StopCircle}
                className="w-full sm:w-auto font-bold"
              >
                Stop Timer
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={handleStartTimer}
                isLoading={timerLoading}
                leftIcon={Play}
                className="w-full sm:w-auto font-bold"
              >
                Start Timer
              </Button>
            )}
          </div>
        </div>

        {/* Supervisor Review Status & Actions */}
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-purple-500" />
              Review Status
              <InfoTip text={HELP_TIPS.reviewStatus} label="What is a review?" />
            </span>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">
              {currentTask.reviewStatus === 'passed' ? (
                <span className="text-emerald-600 font-black dark:text-emerald-400">
                  ✓ Approved (+15 Pts)
                </span>
              ) : currentTask.reviewStatus === 'rejected' ? (
                <span className="text-rose-600 font-black dark:text-rose-400">
                  ⚠️ {reviewLabel('rejected')}
                </span>
              ) : currentTask.reviewStatus === 'pending_review' ? (
                <span className="text-amber-600 font-black dark:text-amber-400">
                  ⏳ {reviewLabel('pending_review')}
                </span>
              ) : (
                'In Development'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Submit for review button */}
            {currentTask.reviewStatus !== 'passed' &&
              currentTask.reviewStatus !== 'pending_review' && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSubmitForReview}
                  isLoading={reviewLoading}
                  className="w-full sm:w-auto font-semibold"
                >
                  Submit for Review
                </Button>
              )}

            {/* Supervisor pass & reject controls */}
            {isSupervisor && currentTask.reviewStatus === 'pending_review' && (
              <>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handlePassReview}
                  isLoading={reviewLoading}
                  leftIcon={ThumbsUp}
                  className="font-semibold"
                >
                  Approve (+15)
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowRejectInput(!showRejectInput)}
                  leftIcon={ThumbsDown}
                  className="font-semibold"
                >
                  Reject
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Rejection input prompt */}
      {showRejectInput && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 space-y-3">
          <label className="text-xs font-bold text-rose-800 dark:text-rose-200 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            Mandatory Revision Feedback for Assignees
          </label>
          <textarea
            value={rejectionNote}
            onChange={(e) => setRejectionNote(e.target.value)}
            placeholder="Explain what needs to be fixed or adjusted before this deliverable can be approved..."
            rows={3}
            className="w-full p-2.5 rounded-xl border border-rose-200 dark:border-rose-800 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500"
          />
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowRejectInput(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={handleRejectReview}
              isLoading={reviewLoading}
              className="font-bold"
            >
              Confirm Rejection & Send Note
            </Button>
          </div>
        </div>
      )}

      {/* Supervisor rejection feedback callout if rejected */}
      {currentTask.supervisorNote && currentTask.reviewStatus === 'rejected' && (
        <div className="p-3.5 rounded-2xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-xs space-y-1">
          <p className="font-bold text-rose-800 dark:text-rose-200 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            Supervisor Feedback Note:
          </p>
          <p className="text-rose-700 dark:text-rose-300 leading-relaxed pl-5">
            "{currentTask.supervisorNote}"
          </p>
        </div>
      )}

      {/* Tabs Switcher */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('details')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            activeTab === 'details'
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Task Editor
        </button>
        <button
          onClick={() => setActiveTab('comments')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'comments'
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Comments
        </button>
        <button
          onClick={() => setActiveTab('activities')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'activities'
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          Audit Trail
        </button>
      </div>

      {/* Tab 1: Task Editor */}
      {activeTab === 'details' && (
        <div className="space-y-4">
          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Deliverable Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Description & Specifications
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Add comprehensive specifications or delivery guidelines..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed"
            />
          </div>

          {/* Status, Priority & Due Date Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Workflow Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-200 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="in-review">Waiting for review</option>
                <option value="done">Done</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-200 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-200 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Subtasks Checklist */}
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5 text-indigo-500" />
                Subtask Checklist ({subtasks.filter((s) => s.completed).length}/
                {subtasks.length})
              </label>
            </div>

            <div className="space-y-1.5 max-h-40 overflow-y-auto">
              {subtasks.map((st, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs"
                >
                  <label className="flex items-center gap-2 cursor-pointer select-none min-w-0">
                    <input
                      type="checkbox"
                      checked={st.completed}
                      onChange={() => toggleSubtask(idx)}
                      className="rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer dark:text-indigo-400"
                    />
                    <span
                      className={`truncate ${
                        st.completed
                          ? 'line-through text-slate-400'
                          : 'text-slate-700 dark:text-slate-200 font-medium'
                      }`}
                    >
                      {st.title}
                    </span>
                  </label>
                  <button
                    onClick={() => removeSubtask(idx)}
                    className="text-slate-400 hover:text-rose-500 p-1 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                placeholder="Add new checklist item..."
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addSubtask(e)}
                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <Button variant="outline" size="sm" onClick={addSubtask} className="shrink-0 font-semibold">
                Add
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Comments */}
      {activeTab === 'comments' && (
        <div className="space-y-4">
          <form onSubmit={handleAddComment} className="flex gap-2">
            <input
              type="text"
              placeholder="Leave a comment or update..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={submittingComment}
              leftIcon={Send}
              className="shrink-0 font-semibold"
            >
              Post
            </Button>
          </form>

          <div className="space-y-2.5 max-h-56 overflow-y-auto">
            {loadingComments ? (
              <div className="py-8 text-center text-xs text-slate-400">
                Loading comments...
              </div>
            ) : comments.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                No comments yet on this deliverable.
              </div>
            ) : (
              comments.map((c) => (
                <div
                  key={c._id}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Avatar name={c.authorId?.name} size="xs" />
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {c.authorId?.name}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400">
                      {new Date(c.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 pl-6 leading-relaxed">
                    {c.content}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Activities */}
      {activeTab === 'activities' && (
        <div className="space-y-2 max-h-56 overflow-y-auto text-xs">
          {loadingActivities ? (
            <div className="py-8 text-center text-slate-400">
              Loading audit trail...
            </div>
          ) : activities.length === 0 ? (
            <div className="py-8 text-center text-slate-400">
              No activity recorded yet.
            </div>
          ) : (
            activities.map((a) => (
              <div
                key={a._id}
                className="p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 truncate">
                  <Avatar name={a.actorId?.name} size="xs" />
                  <span className="text-slate-600 dark:text-slate-300 truncate">
                    <strong className="text-slate-800 dark:text-slate-100">
                      {a.actorId?.name}
                    </strong>{' '}
                    {a.action?.replace(/_/g, ' ')}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 shrink-0">
                  {new Date(a.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {/* Error display */}
      {error && (
        <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 p-2.5 rounded-xl border border-rose-200 dark:border-rose-800">
          {error}
        </p>
      )}

      {/* Bottom Save & Delete Actions */}
      <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          {confirmDelete ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-rose-600 font-bold dark:text-rose-400">
                Permanently delete?
              </span>
              <Button
                variant="danger"
                size="sm"
                onClick={handleDelete}
                isLoading={deleting}
                className="font-bold"
              >
                Yes, Delete
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmDelete(true)}
              className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 w-full sm:w-auto dark:text-rose-400 dark:hover:text-rose-300"
              leftIcon={Trash2}
            >
              Delete Task
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
          <Button variant="outline" size="sm" onClick={onClose} className="w-full sm:w-auto font-medium">
            Close Section
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleSave}
            isLoading={saving}
            leftIcon={Save}
            className="w-full sm:w-auto font-bold"
          >
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  );
};

export default TaskDetailSection;
