import React, { useState, useEffect } from 'react';
import { NewTaskRepeat, repeatPayload } from './RepeatEditor';
import api from '../../api/axios';
import { Modal, Button, Input } from '../ui';
import InfoTip from '../ui/InfoTip';
import { HELP_TIPS } from '../../content/labels';
import { Plus, Trash2, Calendar, CheckSquare, Tag, Users } from 'lucide-react';

export const CreateTaskModal = ({
  isOpen,
  onClose,
  projects = [],
  workspaceMembers = [],
  defaultStatus = 'todo',
  defaultProjectId = '',
  defaultDueDate = '',
  lockProject = false,
  projectTeamIds = [],
  onCreated,
}) => {
  const [projectId, setProjectId] = useState(defaultProjectId);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState(defaultStatus);
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState(defaultDueDate);
  const [isDailyTask, setIsDailyTask] = useState(false);
  const [repeat, setRepeat] = useState(null);
  const [assigneeIds, setAssigneeIds] = useState([]);
  const [labelInput, setLabelInput] = useState('');
  const [labels, setLabels] = useState([]);
  const [subtaskInput, setSubtaskInput] = useState('');
  const [subtasks, setSubtasks] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Sync default values when modal opens
  useEffect(() => {
    if (isOpen) {
      setProjectId(defaultProjectId || (projects[0]?._id ?? ''));
      setStatus(defaultStatus || 'todo');
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueDate(defaultDueDate || '');
      setIsDailyTask(false);
      setAssigneeIds([]);
      setLabels([]);
      setLabelInput('');
      setSubtasks([]);
      setSubtaskInput('');
      setError('');
    }
  }, [isOpen, defaultStatus, defaultProjectId, defaultDueDate, projects]);

  const handleAddSubtask = (e) => {
    e?.preventDefault();
    if (!subtaskInput.trim()) return;
    setSubtasks((prev) => [
      ...prev,
      { title: subtaskInput.trim(), completed: false },
    ]);
    setSubtaskInput('');
  };

  const handleRemoveSubtask = (index) => {
    setSubtasks((prev) => prev.filter((_, idx) => idx !== index));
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

  const handleToggleAssignee = (userId) => {
    setAssigneeIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!projectId) {
      setError('Please select a project');
      return;
    }
    if (!title.trim()) {
      setError('Task title is required');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const payload = {
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
        isDailyTask,
        ...(repeat ? { recurrence: repeatPayload(repeat) } : {}),
        assigneeIds,
        labels,
        subtasks,
      };

      const res = await api.post(`/projects/${projectId}/tasks`, payload);
      const createdTask = res.data.data.task;

      if (onCreated) {
        onCreated(createdTask);
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create New Task"
      description="Add a task to your project and track it on your board"
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSubmit}
            isLoading={loading}
          >
            Create Task
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300">
            {error}
          </div>
        )}

        {/* Project Select */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 dark:text-slate-300">
            Project <span className="text-rose-500">*</span>
          </label>
          {lockProject ? (
            <p className="w-full text-xs font-semibold bg-slate-100 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 dark:bg-slate-800 dark:border-slate-800 dark:text-slate-100" data-testid="locked-project">
              {projects.find((p) => p._id === projectId)?.name || projects[0]?.name}
            </p>
          ) : (
          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            required
            className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all dark:bg-slate-800/60 dark:border-slate-800 dark:focus:bg-slate-900"
          >
            <option value="" disabled>
              Select a project...
            </option>
            {projects.map((proj) => (
              <option key={proj._id} value={proj._id}>
                {proj.name}
              </option>
            ))}
          </select>
          )}
        </div>

        {/* Title */}
        <Input
          label="Task Title"
          required
          placeholder="e.g. Design authentication workflow"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        {/* Description */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 dark:text-slate-300">
            Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add any relevant details, requirements, or links..."
            className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl p-3 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all resize-none dark:bg-slate-800/60 dark:border-slate-800 dark:focus:bg-slate-900"
          />
        </div>

        {/* Status & Priority Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 dark:text-slate-300">
              Column Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all dark:bg-slate-800/60 dark:border-slate-800 dark:focus:bg-slate-900"
            >
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="in-review">Waiting for review</option>
              <option value="done">Done</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 dark:text-slate-300">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all dark:bg-slate-800/60 dark:border-slate-800 dark:focus:bg-slate-900"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
        </div>

        {/* Due Date */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 dark:text-slate-300">
            Due Date
          </label>
          <div className="relative">
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all dark:bg-slate-800/60 dark:border-slate-800 dark:focus:bg-slate-900"
            />
          </div>
        </div>

        <NewTaskRepeat value={repeat} onChange={setRepeat} blocked={isDailyTask} />

        {/* 24-Hour Priority Task & Gamification Flag */}
        <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 space-y-1 dark:border-amber-800">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isDailyTask}
              disabled={Boolean(repeat)}
              onChange={(e) => setIsDailyTask(e.target.checked)}
              className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 border-slate-300 cursor-pointer dark:text-amber-400 dark:border-slate-700"
            />
            <span className="text-xs font-extrabold text-amber-900 flex items-center gap-1.5 dark:text-amber-200">
              ⚡ 24-Hour Daily Task (1-Day Deadline)
            </span>
          </label>
          <p className="text-[11px] text-amber-800 leading-relaxed pl-6 dark:text-amber-300">
            Must be completed within 24 hours. If overdue, <strong>10 points</strong> will be deducted from assigned team members.{' '}
            <InfoTip text={HELP_TIPS.dailyTask} label="What is a 24-hour task?" />
          </p>
        </div>

        {/* Assignees (Workspace Members). People on this project come first when the project is known. */}
        {workspaceMembers.length > 0 && (
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 dark:text-slate-300">
              Assign Team Members
            </label>
            <div className="space-y-2 max-h-40 overflow-y-auto p-2 bg-slate-50/70 border border-slate-200/70 rounded-xl dark:bg-slate-800/60 dark:border-slate-800/70">
              {(() => {
                const people = workspaceMembers
                  .map((member) => member.user || member.userId)
                  .filter((u) => u && !u.isSuperAdmin);
                const onProject = new Set((projectTeamIds || []).map(String));
                const first = people.filter((u) => onProject.has(String(u._id)));
                const rest = people.filter((u) => !onProject.has(String(u._id)));
                const chip = (memberUser) => {
                  const isSelected = assigneeIds.includes(memberUser._id);
                  return (
                    <button
                      key={memberUser._id}
                      type="button"
                      onClick={() => handleToggleAssignee(memberUser._id)}
                      aria-pressed={isSelected}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[32px] rounded-lg text-xs font-medium transition-all ${
                        isSelected
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                      }`}
                    >
                      <span>{memberUser.name}</span>
                    </button>
                  );
                };
                if (!first.length) return <div className="flex flex-wrap gap-2">{rest.map(chip)}</div>;
                return (
                  <>
                    <div role="group" aria-label="On this project">
                      <p className="text-[11px] font-bold text-slate-600 mb-1 dark:text-slate-300">On this project</p>
                      <div className="flex flex-wrap gap-2">{first.map(chip)}</div>
                    </div>
                    {rest.length > 0 && (
                      <div role="group" aria-label="Others in the workspace">
                        <p className="text-[11px] font-bold text-slate-600 mb-1 dark:text-slate-300">Others in the workspace</p>
                        <div className="flex flex-wrap gap-2">{rest.map(chip)}</div>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        )}

        {/* Labels / Tags */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 dark:text-slate-300">
            Labels (Press Enter to add)
            <InfoTip text={HELP_TIPS.labels} label="What are labels?" />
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
              placeholder={labels.length === 0 ? 'e.g. backend, bug, ui' : ''}
              value={labelInput}
              onChange={(e) => setLabelInput(e.target.value)}
              onKeyDown={handleAddLabel}
              className="text-xs bg-transparent focus:outline-hidden flex-1 min-w-[120px]"
            />
          </div>
        </div>

        {/* Subtasks Section */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 dark:text-slate-300">
            Subtask Checklist
          </label>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Add subtask and press enter..."
                value={subtaskInput}
                onChange={(e) => setSubtaskInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtask();
                  }
                }}
                className="flex-1 text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all dark:bg-slate-800/60 dark:border-slate-800 dark:focus:bg-slate-900"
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

            {subtasks.length > 0 && (
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {subtasks.map((st, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-200/60 text-xs dark:bg-slate-800/60 dark:border-slate-800/60"
                  >
                    <span className="text-slate-700 font-medium truncate dark:text-slate-300">
                      {st.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSubtask(idx)}
                      className="text-slate-400 hover:text-rose-600 transition-colors dark:hover:text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
};
