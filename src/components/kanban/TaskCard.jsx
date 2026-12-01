import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, CheckSquare, GripVertical, AlertTriangle, Zap, Clock, Paperclip, Lock } from 'lucide-react';
import { Badge, Avatar } from '../ui';
import { reviewLabel } from '../../content/labels';
import MoveToMenu from './MoveToMenu';
import { WORK_TEXT } from '../../content/labels';

export const TaskCard = ({ task, onClick, isOverlay = false, onMove, columns, selectMode = false, selected = false, onToggleSelect }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task._id,
    data: {
      type: 'Task',
      task,
    },
    disabled: isOverlay || selectMode,
  });

  const style = {
    transition,
    transform: CSS.Translate.toString(transform),
  };

  const totalSubtasks = task.subtasks?.length || 0;
  const completedSubtasks =
    task.subtasks?.filter((s) => s.completed).length || 0;

  const isOverdue =
    task.dueDate &&
    new Date(task.dueDate) < new Date() &&
    task.status !== 'done';

  const formatDueDate = (dateStr) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
  };

  const project =
    typeof task.projectId === 'object' && task.projectId !== null
      ? task.projectId
      : null;

  const hasActiveTimers = task.activeTimers && task.activeTimers.length > 0;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer dark:bg-slate-900 dark:border-slate-800/90 ${
        isDragging ? 'opacity-30 border-indigo-400 border-dashed scale-95' : ''
      } ${
        isOverlay
          ? 'shadow-2xl ring-2 ring-indigo-500/30 rotate-1 scale-[1.02] cursor-grabbing bg-white/95 backdrop-blur-md dark:bg-slate-900/95'
          : ''
      } ${task.isDailyTask && !task.penalizedAt ? 'hover:border-amber-300 dark:hover:border-amber-700' : ''} ${
        task.isFlagged ? 'border-rose-300 bg-rose-50/20 dark:bg-rose-950/30 hover:border-rose-400 dark:border-rose-700' : ''
      }`}
      data-task-card="true"
      onClick={() => (selectMode ? onToggleSelect?.(task) : onClick && onClick(task))}
    >
      {selectMode && (
        <label className="absolute top-1 left-1 z-10 min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer" onClick={(e) => e.stopPropagation()}>
          <input type="checkbox" checked={selected} onChange={() => onToggleSelect?.(task)} aria-label={WORK_TEXT.pick(task.title)} className="w-5 h-5 rounded text-indigo-600 dark:text-indigo-400" />
        </label>
      )}
      {/* Top Left Accent Pip when 24h task */}
      {task.isDailyTask && (
        <span
          className={`absolute -top-1.5 -right-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full text-white text-[8px] font-black ${
            task.penalizedAt ? 'bg-rose-500 ring-2 ring-white dark:ring-slate-800' : 'bg-amber-500 ring-2 ring-white animate-pulse dark:ring-slate-800'
          }`}
          title={task.penalizedAt ? '24h Task Overdue' : '24h Daily Task'}
        >
          ⚡
        </span>
      )}

      {/* Drag Handle & Top Metadata */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-1.5 flex-wrap min-w-0">
          {project && (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 bg-slate-50 border border-slate-200/80 rounded-lg px-2 py-0.5 truncate max-w-[140px] dark:text-slate-300 dark:bg-slate-800/60 dark:border-slate-800/80">
              <span
                className="w-2 h-2 rounded-full shrink-0 ring-1 ring-black/5"
                style={{ backgroundColor: project.color || '#6366f1' }}
              />
              <span className="truncate">{project.name}</span>
            </span>
          )}
          <Badge variant={task.priority} size="sm">
            {task.priority}
          </Badge>
          {(task.blockedBy || []).some((b) => b && b.status !== 'done') && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-800 border border-slate-300 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700" title={WORK_TEXT.blockedHint}>
              <Lock className="w-2.5 h-2.5" aria-hidden="true" /> {WORK_TEXT.blocked}
            </span>
          )}
          {task.isFlagged && (
            <span
              className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-rose-100 text-rose-800 border border-rose-300 animate-pulse dark:bg-rose-900/40 dark:text-rose-300 dark:border-rose-700"
              title="Problem or blocker flagged by team member"
            >
              🚨 Blocker
            </span>
          )}
          {task.isDailyTask && (
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-black px-1.5 py-0.5 rounded-md ${
                task.penalizedAt
                  ? 'bg-rose-100 text-rose-700 border border-rose-200 dark:bg-rose-900/40 dark:text-rose-300 dark:border-rose-800'
                  : 'bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-900/40 dark:text-amber-300 dark:border-amber-800'
              }`}
              title={
                task.penalizedAt
                  ? 'Overdue: -10 points penalized'
                  : 'Must be completed within 24 hours'
              }
            >
              <Zap className="w-2.5 h-2.5 fill-current" />
              {task.penalizedAt ? '-10 Pts' : '24h'}
            </span>
          )}
          {hasActiveTimers && (
            <span className="inline-flex items-center gap-1 text-[10px] font-black px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              Live
            </span>
          )}
          {task.reviewStatus === 'pending_review' && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800">
              {reviewLabel('pending_review')}
            </span>
          )}
          {task.reviewStatus === 'rejected' && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800">
              Revision
            </span>
          )}
        </div>

        {/* Drag handle button with listeners */}
        <div
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          className="text-slate-300 hover:text-slate-600 cursor-grab active:cursor-grabbing p-1 rounded-md hover:bg-slate-50 transition-colors opacity-60 group-hover:opacity-100 dark:hover:text-slate-300 dark:hover:bg-slate-800/60"
          title="Drag to reorder"
        >
          <GripVertical className="w-4 h-4" />
        </div>
      </div>

      {/* Task Title */}
      <h4 className="text-sm font-bold text-slate-800 leading-snug tracking-tight mb-1 group-hover:text-indigo-600 transition-colors dark:text-slate-100 dark:group-hover:text-indigo-400">
        {task.title}
      </h4>

      {/* Description Snippet */}
      {task.description && (
        <p className="text-xs text-slate-500 line-clamp-2 mb-3 leading-relaxed dark:text-slate-400">
          {task.description}
        </p>
      )}

      {/* Labels */}
      {task.labels && task.labels.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {task.labels.map((label, idx) => (
            <span
              key={idx}
              className="text-[10px] font-medium text-indigo-700 bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-100 rounded-md px-1.5 py-0.5 dark:text-indigo-300 dark:border-indigo-800"
            >
              #{label}
            </span>
          ))}
        </div>
      )}

      {/* Subtasks Progress Bar (if any subtasks) */}
      {totalSubtasks > 0 && (
        <div className="mb-3 space-y-1">
          <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium dark:text-slate-400">
            <span className="flex items-center gap-1">
              <CheckSquare className="w-3 h-3 text-slate-400" />
              Subtasks
            </span>
            <span>
              {completedSubtasks}/{totalSubtasks}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden dark:bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                completedSubtasks === totalSubtasks
                  ? 'bg-emerald-500'
                  : 'bg-indigo-500'
              }`}
              style={{
                width: `${(completedSubtasks / totalSubtasks) * 100}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Card Footer: Due Date & Assignees */}
      <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 text-xs dark:border-slate-800">
        {/* Due Date Indicator */}
        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
          {task.dueDate ? (
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 rounded-md ${
                isOverdue
                  ? 'text-rose-700 bg-rose-50 font-bold dark:text-rose-300 dark:bg-rose-950/40'
                  : 'text-slate-500 bg-slate-50 dark:text-slate-400 dark:bg-slate-800/60'
              }`}
            >
              {isOverdue ? (
                <AlertTriangle className="w-3 h-3 text-rose-500" />
              ) : (
                <Calendar className="w-3 h-3 text-slate-400" />
              )}
              {formatDueDate(task.dueDate)}
            </span>
          ) : (
            <span className="text-[11px] text-slate-300">No due date</span>
          )}

          {task.attachmentCount > 0 && (
            <span
              className="inline-flex items-center gap-1 text-[10px] text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded-md font-medium dark:text-slate-300 dark:bg-slate-800"
              aria-label={`${task.attachmentCount} ${task.attachmentCount === 1 ? 'file' : 'files'} attached`}
              title={`${task.attachmentCount} ${task.attachmentCount === 1 ? 'file' : 'files'} attached`}
            >
              <Paperclip className="w-2.5 h-2.5 text-slate-400" aria-hidden="true" />
              {task.attachmentCount}
            </span>
          )}

          {task.totalDurationSeconds > 0 && (
            <span className="inline-flex items-center gap-1 text-[10px] text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded-md font-medium dark:text-slate-300 dark:bg-slate-800">
              <Clock className="w-2.5 h-2.5 text-slate-400" />
              {Math.floor(task.totalDurationSeconds / 3600) > 0
                ? `${Math.floor(task.totalDurationSeconds / 3600)}h ${Math.floor((task.totalDurationSeconds % 3600) / 60)}m`
                : `${Math.max(1, Math.floor(task.totalDurationSeconds / 60))}m`}
            </span>
          )}
        </div>

        {/* Assignee Avatars */}
        <div className="flex items-center -space-x-1.5">
          {task.assigneeIds && task.assigneeIds.length > 0 ? (
            task.assigneeIds.slice(0, 3).map((assignee) => (
              <Avatar
                key={assignee._id || assignee}
                name={assignee.name || 'Member'}
                src={assignee.avatar}
                size="xs"
                className="ring-2 ring-white dark:ring-slate-800"
              />
            ))
          ) : (
            <span className="text-[10px] text-slate-400">Unassigned</span>
          )}
          {task.assigneeIds && task.assigneeIds.length > 3 && (
            <div className="w-6 h-6 rounded-full bg-slate-100 text-[10px] font-bold text-slate-600 flex items-center justify-center ring-2 ring-white dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-800">
              +{task.assigneeIds.length - 3}
            </div>
          )}
        </div>
      </div>
      {!isOverlay && onMove && columns && <MoveToMenu task={task} columns={columns} onMove={onMove} />}
    </div>
  );
};
