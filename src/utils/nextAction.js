// One friendly suggestion based on the real numbers on the Dashboard.
// stats = data.stats from GET /workspaces/:id/dashboard.
export const nextBestAction = ({ job, stats }) => {
  const t = stats?.tasks || {};
  const p = stats?.projects || {};
  const inReview = Number(t.inReview || 0);
  const overdue = Number(t.overdue || 0);
  const mine = Number(t.assignedToMe || 0);
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  if (job === 'superadmin') {
    return { title: 'Look at the whole platform', text: 'Open the SuperAdmin page to see every workspace. You can read everything but change nothing.', label: 'Open SuperAdmin', link: '/admin' };
  }

  if (job === 'owner' || job === 'admin') {
    if (!Number(p.total || 0)) {
      return { title: 'Create your first project', text: 'A project holds the tasks for one goal. Choose a project supervisor who will check the finished work.', label: 'Create a project', link: '/projects' };
    }
    if (!Number(t.total || 0)) {
      return { title: 'Add your first task', text: 'Tasks are the pieces of work. Give each one to a person and set a due date.', label: 'Add a task', link: '/tasks' };
    }
    if (inReview > 0) {
      return { title: `${plural(inReview, 'task is', 'tasks are')} waiting for review`, text: 'Work that waits too long slows the team down. Approve it, or send it back with a note.', label: 'Open the task board', link: '/tasks' };
    }
    if (overdue > 0) {
      return { title: `${plural(overdue, 'task is', 'tasks are')} overdue`, text: 'Check who is stuck and offer help.', label: 'See overdue tasks', link: '/tasks' };
    }
    return { title: 'Everything looks calm', text: 'Invite another teammate or check the Members list in Settings.', label: 'Open Settings', link: '/settings' };
  }

  if (job === 'supervisor') {
    if (inReview > 0) {
      return { title: `${plural(inReview, 'task is', 'tasks are')} waiting for your review`, text: 'Open the Waiting for review column. Approve good work or reject it with a note that says what to fix.', label: 'Review now', link: '/tasks' };
    }
    return { title: 'No work is waiting for you', text: 'Look at the problems people have flagged, or check overdue tasks.', label: 'Open the task board', link: '/tasks' };
  }

  // team member
  if (mine > 0) {
    return { title: `You have ${plural(mine, 'task', 'tasks')} assigned to you`, text: 'Open the first one, start the timer, and send it for review when you finish.', label: 'Open my tasks', link: '/tasks' };
  }
  return { title: 'No tasks are assigned to you yet', text: 'Ask your Owner, Admin or project supervisor to assign you a task. Meanwhile read the steps below.', label: 'Look at the task board', link: '/tasks' };
};
