import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { useTaskPatchEvents } from '../../hooks/useTaskPatchEvents';
import { applyTaskEventToTask } from '../../utils/taskEvents';
import { Modal, Button, Badge, Avatar } from '../ui';
import InfoTip from '../ui/InfoTip';
import { HELP_TIPS, statusLabel, reviewLabel } from '../../content/labels';
import Celebration from '../common/Celebration';
import TaskAttachments from './TaskAttachments';
import { TaskRepeat } from './RepeatEditor';
import TaskBlockers from './TaskBlockers';
import MentionTextarea from '../common/MentionTextarea';
import MentionText from '../common/MentionText';
import { peopleFromMembers, mentionIdsFor } from '../../utils/mentions';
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
  Paperclip,
} from 'lucide-react';

export const TaskDetailModal = ({
  isOpen,
  onClose,
  task,
  workspaceMembers = [],
  onUpdated,
  onDeleted,
}) => {
  if (!task) return null;

  const { user } = useAuth();
  const { socket, joinTask, leaveTask } = useSocket();

  // Internal Task State
  const [currentTask, setCurrentTask] = useState(task);

  // Tab State: 'details' | 'comments' | 'activities'
  const [activeTab, setActiveTab] = useState('details');
  const [fileCount, setFileCount] = useState(task.attachmentCount || 0);
  const mentionPeople = peopleFromMembers(workspaceMembers, user?._id);
  const [pickedNew, setPickedNew] = useState([]);
  const [pickedEdit, setPickedEdit] = useState([]);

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

  // Time Tracker State
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerLoading, setTimerLoading] = useState(false);

  // Supervisor Review State
  const [reviewLoading, setReviewLoading] = useState(false);
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [rejectionNote, setRejectionNote] = useState('');
  const [showCelebration, setShowCelebration] = useState(false);

  // Comments State (Milestone 10)
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loadingComments, setLoadingComments] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingContent, setEditingContent] = useState('');

  // Activities State (Milestone 10)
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

  // Supervisor Review Controls
  const handleSubmitReview = async () => {
    try {
      setReviewLoading(true);
      setError('');
      const res = await api.post(`/tasks/${currentTask._id}/submit-review`);
      setCurrentTask(res.data.data.task);
      setStatus('in-review');
      if (onUpdated) onUpdated(res.data.data.task);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit for review');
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
      setStatus('done');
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
      setError('Please provide a feedback note explaining what needs revision.');
      return;
    }
    try {
      setReviewLoading(true);
      setError('');
      const res = await api.patch(`/tasks/${currentTask._id}/review/reject`, {
        note: rejectionNote.trim(),
      });
      setCurrentTask(res.data.data.task);
      setStatus('in-progress');
      setShowRejectInput(false);
      setRejectionNote('');
      if (onUpdated) onUpdated(res.data.data.task);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reject task');
    } finally {
      setReviewLoading(false);
    }
  };

  // Join task real-time room & fetch comments/activities when modal is open (Milestone 12)
  useEffect(() => {
    if (isOpen && task?._id) {
      joinTask(task._id);

      // Fetch Comments
      const fetchComments = async () => {
        try {
          setLoadingComments(true);
          const res = await api.get(`/tasks/${task._id}/comments`);
          setComments(res.data.data.comments || []);
        } catch (err) {
          console.error('Failed to load comments:', err);
        } finally {
          setLoadingComments(false);
        }
      };

      // Fetch Activities
      const fetchActivities = async () => {
        try {
          setLoadingActivities(true);
          const res = await api.get(`/tasks/${task._id}/activities`);
          setActivities(res.data.data.activities || []);
        } catch (err) {
          console.error('Failed to load activities:', err);
        } finally {
          setLoadingActivities(false);
        }
      };

      fetchComments();
      fetchActivities();

      return () => {
        leaveTask(task._id);
      };
    }
  }, [isOpen, task?._id]);

  // Live review / timer changes for the task being viewed
  useTaskPatchEvents((payload) => {
    setCurrentTask((prev) => applyTaskEventToTask(prev, payload));
  });

  // Socket.IO event listeners for comments
  useEffect(() => {
    if (!socket || !task?._id) return;

    const handleCommentCreated = (newC) => {
      setComments((prev) => {
        if (prev.some((c) => c._id === newC._id)) return prev;
        return [...prev, newC];
      });
    };

    const handleCommentUpdated = (updatedC) => {
      setComments((prev) =>
        prev.map((c) => (c._id === updatedC._id ? updatedC : c))
      );
    };

    const handleCommentDeleted = ({ commentId }) => {
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    };

    // New activity entries for this task appear live in the Activity tab
    const handleActivityNew = (activity) => {
      const forTask = activity?.taskId?._id || activity?.taskId;
      if (!activity?._id || String(forTask) !== String(task._id)) return;
      setActivities((prev) => (prev.some((a) => a._id === activity._id) ? prev : [activity, ...prev]));
    };

    socket.on('comment:created', handleCommentCreated);
    socket.on('comment:updated', handleCommentUpdated);
    socket.on('comment:deleted', handleCommentDeleted);
    socket.on('activity:new', handleActivityNew);

    return () => {
      socket.off('comment:created', handleCommentCreated);
      socket.off('comment:updated', handleCommentUpdated);
      socket.off('comment:deleted', handleCommentDeleted);
      socket.off('activity:new', handleActivityNew);
    };
  }, [socket, task?._id]);

  // Toggle Subtask Completion live
  const handleToggleSubtask = async (index) => {
    const updatedSubtasks = subtasks.map((st, i) =>
      i === index ? { ...st, completed: !st.completed } : st
    );
    setSubtasks(updatedSubtasks);

    try {
      const res = await api.patch(`/tasks/${task._id}`, {
        subtasks: updatedSubtasks,
      });
      if (onUpdated) onUpdated(res.data.data.task);
    } catch (err) {
      console.error('Failed to update subtask status', err);
    }
  };

  const handleAddSubtask = async (e) => {
    e?.preventDefault();
    if (!newSubtaskTitle.trim()) return;

    const updated = [
      ...subtasks,
      { title: newSubtaskTitle.trim(), completed: false },
    ];
    setSubtasks(updated);
    setNewSubtaskTitle('');

    try {
      const res = await api.patch(`/tasks/${task._id}`, { subtasks: updated });
      if (onUpdated) onUpdated(res.data.data.task);
    } catch (err) {
      console.error('Failed to add subtask', err);
    }
  };

  const handleDeleteSubtask = async (index) => {
    const updated = subtasks.filter((_, i) => i !== index);
    setSubtasks(updated);

    try {
      const res = await api.patch(`/tasks/${task._id}`, { subtasks: updated });
      if (onUpdated) onUpdated(res.data.data.task);
    } catch (err) {
      console.error('Failed to remove subtask', err);
    }
  };

  const handleToggleAssignee = (userId) => {
    setAssigneeIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const handleAddLabel = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = labelInput.trim().replace(/^#/, '');
      if (val && !labels.includes(val)) {
        setLabels((prev) => [...prev, val]);
      }
      setLabelInput('');
    }
  };

  const handleRemoveLabel = (labelToRemove) => {
    setLabels((prev) => prev.filter((l) => l !== labelToRemove));
  };

  // Submit new comment
  const handlePostComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      setSubmittingComment(true);
      const res = await api.post(`/tasks/${task._id}/comments`, {
        content: newComment.trim(),
        mentions: mentionIdsFor(newComment.trim(), pickedNew),
      });
      const created = res.data.data.comment;
      setComments((prev) => {
        if (prev.some((c) => c._id === created._id)) return prev;
        return [...prev, created];
      });
      setNewComment('');
      setPickedNew([]);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post comment');
    } finally {
      setSubmittingComment(false);
    }
  };

  // Edit comment
  const handleSaveEditComment = async (commentId) => {
    if (!editingContent.trim()) return;
    try {
      const res = await api.patch(`/comments/${commentId}`, {
        content: editingContent.trim(),
        mentions: mentionIdsFor(editingContent.trim(), pickedEdit),
      });
      const updated = res.data.data.comment;
      setComments((prev) =>
        prev.map((c) => (c._id === commentId ? updated : c))
      );
      setEditingCommentId(null);
    } catch (err) {
      console.error('Failed to edit comment:', err);
    }
  };

  // Delete comment
  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch (err) {
      console.error('Failed to delete comment:', err);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      setError('Task title is required');
      return;
    }

    try {
      setSaving(true);
      setError('');

      const payload = {
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
        assigneeIds,
        labels,
        subtasks,
      };

      const res = await api.patch(`/tasks/${task._id}`, payload);
      const updatedTask = res.data.data.task;

      if (onUpdated) onUpdated(updatedTask);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }

    try {
      setDeleting(true);
      await api.delete(`/tasks/${task._id}`);
      if (onDeleted) onDeleted(task._id);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete task');
    } finally {
      setDeleting(false);
    }
  };

  const project =
    typeof task.projectId === 'object' && task.projectId !== null
      ? task.projectId
      : null;

  const supervisorId = project?.supervisorId?._id || project?.supervisorId;
  const isSupervisor = supervisorId && supervisorId === user?._id;
  const isOwnerOrAdmin =
    !user?.isSuperAdmin && (user?.role === 'admin' || user?.role === 'owner');
  const canReview = !user?.isSuperAdmin && (isSupervisor || isOwnerOrAdmin);

  const totalSubtasks = subtasks.length;
  const completedSubtasks = subtasks.filter((s) => s.completed).length;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title=""
      size="xl"
      footer={
        user?.isSuperAdmin ? (
          <div className="flex items-center justify-between w-full text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-2 text-amber-800 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200 dark:text-amber-300 dark:bg-amber-950/40 dark:border-amber-800">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              Super Admin Observation Mode (Read-Only)
            </span>
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        ) : (
          <div className="flex items-center justify-between w-full">
            <div>
              {confirmDelete ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                    Are you sure?
                  </span>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={handleDelete}
                    isLoading={deleting}
                  >
                    Confirm Delete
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
                  className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:text-rose-300 dark:hover:bg-rose-950/40"
                  leftIcon={Trash2}
                >
                  Delete Task
                </Button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={onClose} disabled={saving}>
                Close
              </Button>
              <Button
                variant="primary"
                onClick={handleSave}
                isLoading={saving}
                leftIcon={Save}
              >
                Save Changes
              </Button>
            </div>
          </div>
        )
      }
    >
      <div className="space-y-5">
        {showCelebration && (
          <Celebration onComplete={() => setShowCelebration(false)} />
        )}
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300">
            {error}
          </div>
        )}

        {/* 24-Hour Daily Task Banner */}
        {currentTask?.isDailyTask && (
          <div
            className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 text-xs ${
              currentTask.penalizedAt
                ? 'bg-rose-50 border-rose-200 text-rose-900 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-200'
                : 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`p-2 rounded-xl shrink-0 ${
                  currentTask.penalizedAt
                    ? 'bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-400'
                    : 'bg-amber-100 text-amber-600 animate-pulse dark:bg-amber-900/40 dark:text-amber-400'
                }`}
              >
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-sm">
                  {currentTask.penalizedAt
                    ? '⚡ 24-Hour Task Overdue (-10 Pts Penalized)'
                    : '⚡ 24-Hour Daily Task'}
                </p>
                <p className="text-[11px] opacity-90 mt-0.5">
                  {currentTask.penalizedAt
                    ? `1-day deadline expired on ${new Date(
                        currentTask.dailyDeadline
                      ).toLocaleString()}. 10-point penalty recorded.`
                    : `Strict 1-day deadline! Must be completed before ${new Date(
                        currentTask.dailyDeadline
                      ).toLocaleString()}. Overdue tasks lose 10 points!`}
                </p>
              </div>
            </div>
            {currentTask.penalizedAt && (
              <span className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-black text-[10px] uppercase tracking-wider shrink-0">
                -10 Pts
              </span>
            )}
          </div>
        )}

        <TaskBlockers
          task={currentTask}
          canEdit={!user?.isSuperAdmin}
          onSaved={(t) => {
            setCurrentTask(t);
            onUpdated?.(t);
          }}
        />

        {!currentTask?.isDailyTask && (
          <TaskRepeat
            task={currentTask}
            canEdit={!user?.isSuperAdmin}
            onSaved={(t) => {
              setCurrentTask(t);
              onUpdated?.(t);
            }}
          />
        )}

        {/* Supervisor Rejection Feedback Banner */}
        {currentTask?.reviewStatus === 'rejected' &&
          currentTask?.supervisorNote && (
            <div className="p-3.5 rounded-2xl bg-rose-50/90 dark:bg-rose-950/30 border border-rose-200 text-rose-900 space-y-1.5 text-xs dark:border-rose-800 dark:text-rose-200">
              <div className="flex items-center gap-2 font-bold text-rose-700 dark:text-rose-300">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 dark:text-rose-400" />
                <span>Supervisor Revision Requested</span>
              </div>
              <div className="pl-6 bg-white/70 p-2.5 rounded-xl border border-rose-200/60 font-medium text-slate-800 italic dark:bg-slate-900/70 dark:text-slate-100">
                "{currentTask.supervisorNote}"
              </div>
              <p className="text-[11px] text-rose-600 font-medium pl-6 dark:text-rose-400">
                Please make the requested corrections and resubmit the task for review.
              </p>
            </div>
          )}

        {/* Project Tag & Status / Priority Selectors Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          {project && (
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200/80 px-2.5 py-1 rounded-xl dark:text-slate-300 dark:bg-slate-800/60 dark:border-slate-800/80">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: project.color || '#6366f1' }}
              />
              <span>{project.name}</span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="text-xs font-bold uppercase tracking-wider bg-slate-100/90 border border-slate-200 rounded-xl px-3 py-1.5 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 dark:bg-slate-800/90 dark:border-slate-800"
            >
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="in-review">{statusLabel('in-review')}</option>
              <option value="done">Done</option>
            </select>

            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="text-xs font-bold uppercase tracking-wider bg-slate-100/90 border border-slate-200 rounded-xl px-3 py-1.5 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 dark:bg-slate-800/90 dark:border-slate-800"
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
        </div>

        {/* Work Controls: Time Tracker & Supervisor Review Action Card */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 bg-slate-50/80 border border-slate-200/80 rounded-2xl dark:bg-slate-800/60 dark:border-slate-800/80">
          {/* Time Tracker Section */}
          <div className="flex flex-col justify-between space-y-2 pr-0 md:pr-3 md:border-r md:border-slate-200 dark:md:border-slate-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Time Tracking</span>
              </div>
              <span className="text-xs font-bold text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded-lg shadow-2xs dark:text-slate-300 dark:bg-slate-900 dark:border-slate-800">
                Total: {formatDuration(currentTask?.totalDurationSeconds || 0)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              {user?.isSuperAdmin ? (
                <span className="text-[11px] text-slate-500 font-medium italic dark:text-slate-400">
                  Read-only view (timer controls disabled)
                </span>
              ) : activeTimer ? (
                <>
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                    <span>Running: {formatDuration(elapsedSeconds)}</span>
                  </div>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={handleStopTimer}
                    isLoading={timerLoading}
                    leftIcon={StopCircle}
                  >
                    Stop Timer
                  </Button>
                </>
              ) : (
                <>
                  <span className="text-[11px] text-slate-500 font-medium dark:text-slate-400">
                    Timer inactive
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleStartTimer}
                    isLoading={timerLoading}
                    leftIcon={Play}
                    className="text-indigo-600 border-indigo-200 hover:bg-indigo-50 dark:text-indigo-400 dark:border-indigo-800 dark:hover:bg-indigo-950/40"
                  >
                    Start Timer
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Supervisor Review Workflow Section */}
          <div className="flex flex-col justify-between space-y-2 pl-0 md:pl-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                <UserCheck className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                <span>Deliverable Review</span>
                <InfoTip text={HELP_TIPS.reviewStatus} label="What is a review?" />
              </div>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-lg border uppercase tracking-wider ${
                  currentTask?.reviewStatus === 'passed'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                    : currentTask?.reviewStatus === 'rejected'
                    ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800'
                    : currentTask?.reviewStatus === 'pending_review'
                    ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
                    : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-800'
                }`}
              >
                {currentTask?.reviewStatus === 'passed'
                  ? 'Approved (+15 Pts)'
                  : currentTask?.reviewStatus === 'rejected'
                  ? reviewLabel('rejected')
                  : currentTask?.reviewStatus === 'pending_review'
                  ? reviewLabel('pending_review')
                  : 'In Progress'}
              </span>
            </div>

            <div className="pt-1">
              {currentTask?.status === 'in-review' ||
              currentTask?.reviewStatus === 'pending_review' ? (
                canReview ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={handlePassReview}
                        isLoading={reviewLoading}
                        leftIcon={ThumbsUp}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white flex-1"
                      >
                        Approve (+15 Pts)
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => setShowRejectInput(!showRejectInput)}
                        disabled={reviewLoading}
                        leftIcon={ThumbsDown}
                      >
                        Reject
                      </Button>
                    </div>

                    {showRejectInput && (
                      <div className="space-y-2 pt-1 border-t border-slate-200 animate-in fade-in dark:border-slate-800">
                        <textarea
                          rows={2}
                          placeholder="Mandatory feedback note: what is wrong and needs to be fixed..."
                          value={rejectionNote}
                          onChange={(e) => setRejectionNote(e.target.value)}
                          className="w-full text-xs font-medium bg-white border border-rose-300 rounded-xl p-2.5 focus:outline-hidden focus:ring-2 focus:ring-rose-500/20 dark:bg-slate-900 dark:border-rose-700"
                        />
                        <div className="flex justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setShowRejectInput(false);
                              setRejectionNote('');
                            }}
                          >
                            Cancel
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={handleRejectReview}
                            isLoading={reviewLoading}
                          >
                            Confirm Rejection
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-[11px] text-amber-700 font-semibold flex items-center gap-1.5 dark:text-amber-300">
                    <span>Awaiting review by project supervisor</span>
                  </p>
                )
              ) : currentTask?.status === 'done' ||
                currentTask?.reviewStatus === 'passed' ? (
                <p className="text-[11px] text-emerald-700 font-bold flex items-center gap-1 dark:text-emerald-300">
                  <Check className="w-3.5 h-3.5" />
                  <span>Deliverable verified and approved</span>
                </p>
              ) : user?.isSuperAdmin ? (
                <p className="text-[11px] text-slate-500 font-medium italic dark:text-slate-400">
                  Deliverable in progress
                </p>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleSubmitReview}
                  isLoading={reviewLoading}
                  leftIcon={UserCheck}
                  className="w-full text-violet-700 border-violet-200 hover:bg-violet-50 dark:text-violet-300 dark:border-violet-800 dark:hover:bg-violet-950/40"
                >
                  Submit Deliverable for Review
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Editable Title */}
        <div>
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            Task Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full text-lg sm:text-xl font-bold text-slate-800 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-indigo-600 focus:outline-hidden py-1 transition-all dark:text-slate-100 dark:hover:border-slate-700"
            placeholder="Task title..."
          />
        </div>

        {/* Navigation Tabs (Milestones 10 & 12) */}
        <div className="flex items-center border-b border-slate-200 gap-6 text-xs font-bold dark:border-slate-800">
          <button
            onClick={() => setActiveTab('details')}
            className={`pb-2.5 border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'details'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
            }`}
          >
            <span>Details & Checklist</span>
          </button>
          <button
            onClick={() => setActiveTab('comments')}
            className={`pb-2.5 border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'comments'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Discussion ({comments.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('files')}
            className={`pb-2.5 min-h-[44px] sm:min-h-0 border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'files'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
            }`}
          >
            <Paperclip className="w-3.5 h-3.5" />
            <span>Files ({fileCount})</span>
          </button>
          <button
            onClick={() => setActiveTab('activities')}
            className={`pb-2.5 border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'activities'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Activity Log</span>
          </button>
        </div>

        {/* TAB 1: DETAILS */}
        {activeTab === 'details' && (
          <div className="space-y-5 animate-in fade-in duration-100">
            {/* Description */}
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add detailed task notes or acceptance criteria..."
                className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl p-3 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all resize-none dark:bg-slate-800/60 dark:border-slate-800 dark:focus:bg-slate-900"
              />
            </div>

            {/* Subtasks Interactive Checklist */}
            <div className="space-y-3 bg-slate-50/70 p-4 rounded-2xl border border-slate-200/70 dark:bg-slate-800/60 dark:border-slate-800/70">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-100">
                    Checklist Subtasks
                  </h4>
                </div>
                {totalSubtasks > 0 && (
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    {completedSubtasks} of {totalSubtasks} completed (
                    {Math.round((completedSubtasks / totalSubtasks) * 100)}%)
                  </span>
                )}
              </div>

              {/* Subtask Items */}
              <div className="space-y-2">
                {subtasks.map((st, idx) => (
                  <div
                    key={idx}
                    className="group flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all dark:bg-slate-900 dark:border-slate-800/80 dark:hover:border-slate-700"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleSubtask(idx)}
                      className="flex items-center gap-2.5 text-left flex-1"
                    >
                      {st.completed ? (
                        <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 dark:text-emerald-400" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-300 group-hover:text-slate-400 shrink-0" />
                      )}
                      <span
                        className={`text-xs font-medium transition-all ${
                          st.completed
                            ? 'line-through text-slate-400'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {st.title}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteSubtask(idx)}
                      className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-600 transition-opacity p-1 dark:hover:text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                {/* Quick Add Subtask Input */}
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Add an item and press Enter..."
                    value={newSubtaskTitle}
                    onChange={(e) => setNewSubtaskTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSubtask();
                      }
                    }}
                    className="flex-1 text-xs font-medium bg-white border border-slate-200 rounded-xl px-3 py-2 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all dark:bg-slate-900 dark:border-slate-800"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddSubtask}
                  >
                    Add
                  </Button>
                </div>
              </div>
            </div>

            {/* Due Date & Assignees */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Target Due Date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all dark:bg-slate-800/60 dark:border-slate-800 dark:focus:bg-slate-900"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Assignees
                </label>
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 bg-slate-50/70 border border-slate-200/70 rounded-xl dark:bg-slate-800/60 dark:border-slate-800/70">
                  {workspaceMembers
                    .filter((member) => (member.user || member.userId) && !(member.user || member.userId).isSuperAdmin)
                    .map((member) => {
                      const memberUser = member.user || member.userId;
                    if (!memberUser) return null;
                    const isSelected = assigneeIds.includes(memberUser._id);
                    return (
                      <button
                        key={memberUser._id}
                        type="button"
                        onClick={() => handleToggleAssignee(memberUser._id)}
                        className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium transition-all ${
                          isSelected
                            ? 'bg-indigo-600 text-white shadow-2xs'
                            : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                        }`}
                      >
                        <span>{memberUser.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Labels / Tags */}
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Labels
              </label>
              <div className="flex flex-wrap items-center gap-1.5 p-2 bg-slate-50/70 border border-slate-200/70 rounded-xl focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-600 transition-all dark:bg-slate-800/60 dark:border-slate-800/70 dark:focus-within:bg-slate-900">
                {labels.map((l, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-md px-2 py-0.5 dark:text-indigo-300 dark:bg-indigo-950/40 dark:border-indigo-800"
                  >
                    #{l}
                    <button
                      type="button"
                      onClick={() => handleRemoveLabel(l)}
                      className="hover:text-rose-600 ml-0.5 dark:hover:text-rose-400"
                    >
                      &times;
                    </button>
                  </span>
                ))}
                <input
                  type="text"
                  placeholder={
                    labels.length === 0 ? 'Type tag and press Enter...' : ''
                  }
                  value={labelInput}
                  onChange={(e) => setLabelInput(e.target.value)}
                  onKeyDown={handleAddLabel}
                  className="text-xs bg-transparent focus:outline-hidden flex-1 min-w-[120px]"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: COMMENTS & DISCUSSION (Milestone 10) */}
        {activeTab === 'comments' && (
          <div className="space-y-4 animate-in fade-in duration-100">
            {/* Post Comment Form */}
            <form onSubmit={handlePostComment} className="space-y-2">
              <div className="flex items-start gap-3">
                <Avatar name={user?.name || 'User'} size="sm" />
                <div className="flex-1 space-y-2">
                  <MentionTextarea
                    rows={2}
                    label="Write a comment. Type @ to mention someone."
                    placeholder="Write a comment. Type @ to mention someone..."
                    value={newComment}
                    onChange={setNewComment}
                    onPick={(p) => setPickedNew((prev) => [...prev, p])}
                    people={mentionPeople}
                    className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl p-3 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all resize-none dark:bg-slate-800/60 dark:border-slate-800 dark:focus:bg-slate-900"
                  />
                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      isLoading={submittingComment}
                      disabled={!newComment.trim()}
                      leftIcon={Send}
                    >
                      Post Comment
                    </Button>
                  </div>
                </div>
              </div>
            </form>

            {/* Comment Thread List */}
            <div className="space-y-3 pt-3 border-t border-slate-100 max-h-80 overflow-y-auto dark:border-slate-800">
              {loadingComments ? (
                <div className="py-6 text-center text-xs text-slate-400">
                  Loading discussion...
                </div>
              ) : comments.length === 0 ? (
                <div className="py-8 text-center text-slate-400 space-y-1">
                  <MessageSquare className="w-6 h-6 mx-auto text-slate-300" />
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    No comments on this task yet
                  </p>
                  <p className="text-[11px]">
                    Start the discussion above with your team.
                  </p>
                </div>
              ) : (
                comments.map((c) => {
                  const isAuthor =
                    c.authorId?._id === user?._id || c.authorId === user?._id;
                  const isEditing = editingCommentId === c._id;

                  return (
                    <div
                      key={c._id}
                      className="p-3 rounded-2xl bg-slate-50/70 border border-slate-200/60 space-y-2 text-xs dark:bg-slate-800/60 dark:border-slate-800/60"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Avatar
                            name={c.authorId?.name || 'Member'}
                            src={c.authorId?.avatar}
                            size="xs"
                          />
                          <span className="font-bold text-slate-800 dark:text-slate-100">
                            {c.authorId?.name || 'Member'}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(c.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>

                        {isAuthor && !isEditing && (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => {
                                setEditingCommentId(c._id);
                                setEditingContent(c.content);
                                // people already mentioned stay mentioned unless their name is removed
                                setPickedEdit(mentionPeople.filter((p) => (c.mentions || []).map(String).includes(p._id)));
                              }}
                              className="p-1 text-slate-400 hover:text-indigo-600 transition-colors dark:hover:text-indigo-400"
                              title="Edit comment"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteComment(c._id)}
                              className="p-1 text-slate-400 hover:text-rose-600 transition-colors dark:hover:text-rose-400"
                              title="Delete comment"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>

                      {isEditing ? (
                        <div className="space-y-2 pt-1">
                          <MentionTextarea
                            rows={2}
                            label="Edit your comment. Type @ to mention someone."
                            value={editingContent}
                            onChange={setEditingContent}
                            onPick={(p) => setPickedEdit((prev) => [...prev, p])}
                            people={mentionPeople}
                            className="w-full text-xs font-medium bg-white border border-slate-300 rounded-xl p-2.5 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 dark:bg-slate-900 dark:border-slate-700"
                          />
                          <div className="flex justify-end gap-1.5">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setEditingCommentId(null)}
                            >
                              Cancel
                            </Button>
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => handleSaveEditComment(c._id)}
                            >
                              Save
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-slate-700 leading-relaxed pl-7 whitespace-pre-wrap dark:text-slate-300">
                          <MentionText text={c.content} people={mentionPeople} />
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB: FILES */}
        {activeTab === 'files' && (
          <TaskAttachments
            taskId={currentTask._id}
            currentUserId={user?._id}
            canManage={canReview}
            readOnly={Boolean(user?.isSuperAdmin)}
            onCountChange={(n) => {
              setFileCount(n);
              onUpdated?.({ ...currentTask, attachmentCount: n });
            }}
          />
        )}

        {/* TAB 3: ACTIVITY HISTORY (Milestone 10) */}
        {activeTab === 'activities' && (
          <div className="space-y-3 animate-in fade-in duration-100 max-h-80 overflow-y-auto">
            {loadingActivities ? (
              <div className="py-6 text-center text-xs text-slate-400">
                Loading history...
              </div>
            ) : activities.length === 0 ? (
              <div className="py-8 text-center text-slate-400 space-y-1">
                <History className="w-6 h-6 mx-auto text-slate-300" />
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  No activity recorded yet
                </p>
              </div>
            ) : (
              <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-700">
                {activities.map((act) => (
                  <div key={act._id} className="relative text-xs">
                    <span className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-indigo-500 ring-4 ring-white dark:ring-slate-800" />
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800 dark:text-slate-100">
                        {act.actorId?.name || 'Someone'}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(act.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-slate-500 capitalize mt-0.5 dark:text-slate-400">
                      {act.action.replace(/_/g, ' ')}
                      {act.metadata?.newStatus && (
                        <span> to "{act.metadata.newStatus}"</span>
                      )}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Author / Metadata Footer */}
        {task.createdBy && (
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-xs text-slate-400 dark:border-slate-800">
            <span>
              Created by{' '}
              <strong className="text-slate-600 dark:text-slate-300">
                {task.createdBy.name || 'Member'}
              </strong>
            </span>
            <span>{new Date(task.createdAt).toLocaleString()}</span>
          </div>
        )}
      </div>
    </Modal>
  );
};
