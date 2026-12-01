import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { TaskCard } from './TaskCard';

export const KanbanColumn = ({
  column,
  tasks = [],
  onTaskClick,
  onAddTask,
  onMoveTask,
  allColumns,
  selectMode = false,
  selectedIds,
  onToggleSelect,
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: {
      type: 'Column',
      column,
    },
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col bg-slate-50/70 rounded-3xl border border-slate-200/70 p-3.5 transition-colors dark:bg-slate-800/60 dark:border-slate-800/70 ${
        isOver ? 'bg-indigo-50/40 dark:bg-indigo-950/30 border-indigo-200 ring-2 ring-indigo-500/20 dark:border-indigo-800' : ''
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between pb-3 px-1.5">
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: column.color }}
          />
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {column.title}
          </h3>
          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-200/80 text-slate-700 dark:bg-slate-700/80 dark:text-slate-300">
            {tasks.length}
          </span>
        </div>

        {onAddTask && (
          <button
            onClick={() => onAddTask(column.id)}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-white transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:text-indigo-400 dark:hover:bg-slate-900"
            title={`Add task to ${column.title}`}
            aria-label={`Add task to ${column.title}`}
          >
            <Plus className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Sortable Task List */}
      <SortableContext
        items={tasks.map((t) => t._id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-3 min-h-[140px] flex-1">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onClick={onTaskClick}
              onMove={onMoveTask}
              columns={allColumns}
              selectMode={selectMode}
              selected={Boolean(selectedIds?.has(task._id))}
              onToggleSelect={onToggleSelect}
            />
          ))}

          {tasks.length === 0 && (
            <div className="h-32 rounded-2xl border-2 border-dashed border-slate-200/80 flex flex-col items-center justify-center text-slate-400 text-xs gap-1 dark:border-slate-800/80">
              <span className="font-medium text-slate-500 dark:text-slate-400">No tasks</span>
              <span className="text-[11px] text-slate-400">
                Drag a card or click + to add
              </span>
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
};
