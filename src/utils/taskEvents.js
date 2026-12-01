// Socket events that change part of a task. Each payload carries `taskId` plus only the fields that
// changed, so the client merges them into the task it already has.
export const TASK_PATCH_EVENTS = [
  'task:submitted_review',
  'task:review_passed',
  'task:review_rejected',
  'task:timer_started',
  'task:timer_stopped',
];

const PATCH_FIELDS = [
  'status',
  'reviewStatus',
  'supervisorNote',
  'activeTimers',
  'totalDurationSeconds',
];

// Returns the fields to merge into the task, or null if the payload is unusable
export const patchFromTaskEvent = (payload) => {
  if (!payload || !payload.taskId) return null;
  const patch = {};
  for (const key of PATCH_FIELDS) {
    if (payload[key] !== undefined) patch[key] = payload[key];
  }
  return patch;
};

// Applies the patch to a task list (returns the same array when nothing matched)
export const applyTaskEventToList = (tasks, payload) => {
  const patch = patchFromTaskEvent(payload);
  if (!patch) return tasks;
  let changed = false;
  const next = tasks.map((t) => {
    if (String(t._id) !== String(payload.taskId)) return t;
    changed = true;
    return { ...t, ...patch };
  });
  return changed ? next : tasks;
};

// Applies the patch to a single task if it is the one the event is about
export const applyTaskEventToTask = (task, payload) => {
  const patch = patchFromTaskEvent(payload);
  if (!patch || !task || String(task._id) !== String(payload.taskId)) return task;
  return { ...task, ...patch };
};
