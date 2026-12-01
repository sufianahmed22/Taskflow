// A tiny pretend server for the tutorial. It answers the same questions the real server does, from a sample company
// kept only in memory. Nothing here ever touches the network, and everything is lost when the tutorial ends.
//
// How it is used: while the tutorial runs, `api.defaults.adapter` is swapped for the function made by
// `createDemoAdapter(role)`. Every page keeps using the normal `api` object, so the real pages run unchanged.
import { AxiosError } from 'axios';
import sample from './sample.json';

const DAY = 86400000;
const ISO_FULL = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

const clone = (o) => JSON.parse(JSON.stringify(o));

// The sample was recorded on one day. Move every date so "due in 7 days" is still 7 days away today.
const shiftDates = (value, ms) => {
  if (typeof value === 'string') {
    if (ISO_FULL.test(value)) return new Date(Date.parse(value) + ms).toISOString();
    if (ISO_DAY.test(value)) return new Date(Date.parse(`${value}T00:00:00Z`) + Math.round(ms / DAY) * DAY).toISOString().slice(0, 10);
    return value;
  }
  if (Array.isArray(value)) return value.map((v) => shiftDates(v, ms));
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = shiftDates(v, ms);
    return out;
  }
  return value;
};

export const TUTORIAL_BLOCK_MESSAGE = 'This is a tutorial with sample data. That action is turned off here, nothing was changed.';
export const DEMO_ROLES = ['owner', 'admin', 'supervisor', 'member'];

const ok = (data, message = 'OK', status = 200) => ({ status, body: { success: true, message, data } });
const fail = (status, message) => ({ status, body: { success: false, message } });

export const createDemoServer = (role) => {
  const base = sample.roles[role];
  if (!base) throw new Error(`No sample data for role "${role}"`);
  const shift = Date.now() - sample.capturedAt;
  const S = shiftDates(clone(base), shift);
  const ids = sample.ids;
  const get = (key) => S[key]?.body?.data;

  const me = get('/auth/me').user;
  const wsInfo = get('/workspaces').workspaces[0];
  const members = get('/workspaces/:ws/members').members;
  const tasks = get('/workspaces/:ws/tasks').tasks;
  const projects = get('/workspaces/:ws/projects').projects;
  const details = { [ids.site]: get('/projects/:site').project, [ids.app]: get('/projects/:app').project };
  const invitations = (get('/workspaces/:ws/invitations') || { invitations: [] }).invitations;
  const notifications = get('/notifications').notifications;
  const discussions = get('/projects/:site/discussions') ? get('/projects/:site/discussions').discussions : [];
  const comments = { [ids.t3]: get('/tasks/:t3/comments').comments };
  let counter = 0;
  const nextId = (prefix) => `demo-${prefix}-${++counter}`;

  const person = (id) => {
    const m = members.find((x) => String(x.user._id) === String(id));
    return m ? { _id: m.user._id, name: m.user.name, email: m.user.email, avatar: m.user.avatar || '' } : null;
  };
  const isLead = (project) =>
    ['owner', 'admin'].includes(role) || String(project?.supervisorId?._id || project?.supervisorId || '') === String(me._id);
  const projectOf = (id) => details[id];
  const miniProject = (p) => ({ _id: p._id, name: p.name, status: p.status, color: p.color });

  // ----- keeping the numbers in step with the tasks -----
  const statsFor = (projectId) => {
    const list = tasks.filter((t) => String(t.projectId?._id || t.projectId) === String(projectId));
    const count = (s) => list.filter((t) => t.status === s).length;
    const done = count('done');
    return { total: list.length, todo: count('todo'), inProgress: count('in-progress'), inReview: count('in-review'), done, progress: list.length ? Math.round((done / list.length) * 100) : 0 };
  };
  const syncProject = (projectId) => {
    const p = projectOf(projectId);
    if (!p) return;
    p.taskStats = statsFor(projectId);
    const row = projects.find((x) => String(x._id) === String(projectId));
    if (row) Object.assign(row, { status: p.status, startedAt: p.startedAt, startedBy: p.startedBy, completedAt: p.completedAt, completedBy: p.completedBy, memberIds: p.memberIds, taskStats: p.taskStats });
    tasks.forEach((t) => { if (String(t.projectId?._id) === String(projectId)) t.projectId = miniProject(p); });
  };
  Object.keys(details).forEach(syncProject);

  const reopenIfCompleted = (project) => {
    if (project.status === 'completed') {
      project.status = 'active';
      project.completedAt = null;
      project.completedBy = null;
    }
  };

  const filterTasks = (list, q = {}) => {
    let out = list.filter((t) => (q.archived === 'true' ? t.archivedAt : !t.archivedAt));
    if (q.projectId) out = out.filter((t) => String(t.projectId?._id || t.projectId) === String(q.projectId));
    if (q.status && q.status !== 'all') out = out.filter((t) => t.status === q.status);
    if (q.priority && q.priority !== 'all') out = out.filter((t) => t.priority === q.priority);
    if (q.assigneeId) out = out.filter((t) => (t.assigneeIds || []).some((a) => String(a._id || a) === String(q.assigneeId)));
    if (q.search) {
      const s = String(q.search).toLowerCase();
      out = out.filter((t) => (t.title || '').toLowerCase().includes(s) || (t.description || '').toLowerCase().includes(s));
    }
    if (q.overdue === 'true' || q.overdue === true) out = out.filter((t) => t.dueDate && t.status !== 'done' && Date.parse(t.dueDate) < Date.now());
    if (q.dueThisWeek === 'true' || q.dueThisWeek === true) out = out.filter((t) => t.dueDate && t.status !== 'done' && Date.parse(t.dueDate) < Date.now() + 7 * DAY);
    return out;
  };
  const taskList = (key, q) => {
    const data = get(key);
    const list = filterTasks(tasks, q);
    return ok({ ...data, tasks: list, pagination: { ...(data.pagination || {}), total: list.length, totalPages: 1, page: 1, hasNextPage: false, hasPrevPage: false, limit: Math.max(list.length, 1) } });
  };

  // ----- reads -----
  const read = (key, path, q) => {
    if (key === '/workspaces/:ws/tasks') return taskList(key, q);
    if (key === '/workspaces/:ws/projects') return ok({ projects });
    if (key === '/workspaces/:ws/members') return ok({ members });
    if (key === '/workspaces/:ws/invitations') {
      // people who cannot manage invitations simply see none (keeps the sample quiet)
      if (!['owner', 'admin'].includes(role)) return ok({ invitations: [] });
      return ok({ invitations });
    }
    if (key === '/notifications') return ok({ notifications, unreadCount: notifications.filter((n) => !n.readAt).length });
    if (key === '/tasks/assigned-to-me') {
      const mine = tasks.filter((t) => (t.assigneeIds || []).some((a) => String(a._id || a) === String(me._id)) && t.status !== 'done' && !t.archivedAt);
      return ok({ ...get(key), tasks: mine, pagination: { page: 1, limit: 20, total: mine.length, totalPages: 1 } });
    }
    const pm = path.match(/^\/projects\/([^/]+)$/);
    if (pm) {
      const p = projectOf(pm[1]);
      return p ? ok({ project: p }) : fail(404, 'Project not found');
    }
    const ptm = path.match(/^\/projects\/([^/]+)\/tasks$/);
    if (ptm) return projectOf(ptm[1]) ? taskList('/projects/:site/tasks', { ...q, projectId: ptm[1] }) : fail(404, 'Project not found');
    if (/^\/projects\/[^/]+\/discussions$/.test(path)) return ok({ ...get('/projects/:site/discussions'), discussions });
    const cm = path.match(/^\/tasks\/([^/]+)\/comments$/);
    if (cm) return ok({ ...get('/tasks/:t3/comments'), comments: comments[cm[1]] || [] });
    if (/^\/tasks\/[^/]+\/(activities|flags)$/.test(path) && !S[key]) {
      const kind = path.endsWith('flags') ? 'flags' : 'activities';
      return ok({ [kind]: [] });
    }
    if (key === '/workspaces/:ws/dashboard') {
      const data = clone(get(key));
      const open = tasks.filter((t) => !t.archivedAt);
      const c = (s) => open.filter((t) => t.status === s).length;
      const pr = (p) => open.filter((t) => t.priority === p).length;
      if (data.stats?.tasks) {
        const done = c('done');
        Object.assign(data.stats.tasks, {
          total: open.length, todo: c('todo'), inProgress: c('in-progress'), inReview: c('in-review'), done,
          overdue: open.filter((t) => t.dueDate && t.status !== 'done' && Date.parse(t.dueDate) < Date.now()).length,
          completionRate: open.length ? Math.round((done / open.length) * 100) : 0,
        });
        data.stats.priorityCounts = { low: pr('low'), medium: pr('medium'), high: pr('high'), urgent: pr('urgent') };
        data.stats.statusCounts = { todo: c('todo'), 'in-progress': c('in-progress'), 'in-review': c('in-review'), done };
      }
      if (data.projectProgress) {
        data.projectProgress = data.projectProgress.map((p) => {
          const st = statsFor(p._id);
          const proj = projectOf(p._id);
          return { ...p, status: proj?.status || p.status, totalTasks: st.total, completedTasks: st.done, progress: st.progress };
        });
      }
      return ok(data);
    }
    if (S[key]) return { status: S[key].status, body: S[key].body };
    return fail(404, 'That part is not included in the tutorial.');
  };

  // ----- writes (in memory only) -----
  const write = (method, path, body) => {
    // create a task
    let m = path.match(/^\/projects\/([^/]+)\/tasks$/);
    if (method === 'post' && m) {
      const project = projectOf(m[1]);
      if (!project) return fail(404, 'Project not found');
      if (!isLead(project)) return fail(403, 'Only the Owner, an Admin or the project supervisor can add tasks.');
      const position = tasks.filter((t) => t.status === (body.status || 'todo')).length;
      const task = {
        _id: nextId('task'), workspaceId: wsInfo._id, projectId: miniProject(project), title: body.title || 'New task', description: body.description || '',
        status: body.status || 'todo', priority: body.priority || 'medium',
        assigneeIds: (body.assigneeIds || []).map(person).filter(Boolean), createdBy: person(me._id) || { _id: me._id, name: me.name, email: me.email, avatar: '' },
        dueDate: body.dueDate || null, position, labels: body.labels || [], subtasks: body.subtasks || [], attachmentCount: 0, blockedBy: [], archivedAt: null,
        isDailyTask: false, dailyDeadline: null, penalizedAt: null, totalDurationSeconds: 0, reviewStatus: 'none', supervisorNote: '', completedAt: null,
        pointsAwardedAt: null, isFlagged: false, activeProblemFlagId: null, activeTimers: [], timeLogs: [], rejectionHistory: [],
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      };
      tasks.unshift(task);
      reopenIfCompleted(project);
      syncProject(project._id);
      return ok({ task }, 'Task created successfully', 201);
    }
    // change a task
    m = path.match(/^\/tasks\/([^/]+)(\/position|\/submit-review|\/review\/pass|\/review\/reject)?$/);
    if (m && ['patch', 'post', 'delete'].includes(method)) {
      const task = tasks.find((t) => String(t._id) === String(m[1]));
      if (!task) return fail(404, 'Task not found');
      const project = projectOf(task.projectId?._id);
      const suffix = m[2] || '';
      if (method === 'delete' && !suffix) {
        if (!isLead(project)) return fail(403, 'Only the Owner, an Admin or the project supervisor can delete tasks.');
        tasks.splice(tasks.indexOf(task), 1);
        syncProject(project._id);
        return ok(null, 'Task deleted successfully');
      }
      const wasDone = task.status === 'done';
      if (suffix === '/submit-review' && method === 'post') {
        task.status = 'in-review'; task.reviewStatus = 'pending_review';
      } else if (suffix === '/review/pass' && method === 'patch') {
        if (!isLead(project)) return fail(403, 'Only the project supervisor, an Admin or the Owner can approve a task.');
        Object.assign(task, { status: 'done', reviewStatus: 'passed', completedAt: new Date().toISOString(), pointsAwardedAt: new Date().toISOString() });
      } else if (suffix === '/review/reject' && method === 'patch') {
        if (!isLead(project)) return fail(403, 'Only the project supervisor, an Admin or the Owner can send a task back.');
        Object.assign(task, { status: 'in-progress', reviewStatus: 'rejected', supervisorNote: body.note || body.supervisorNote || '' });
      } else if ((suffix === '' || suffix === '/position') && method === 'patch') {
        if (body.status && body.status !== task.status) {
          if (body.status === 'done' && !isLead(project)) return fail(403, 'Only the project supervisor or a workspace Owner/Admin can mark a task as done. Submit it for review instead.');
          task.status = body.status;
          if (body.status !== 'done') { task.reviewStatus = body.status === 'in-review' ? 'pending_review' : 'none'; task.completedAt = null; }
        }
        for (const k of ['title', 'description', 'priority', 'dueDate', 'labels', 'subtasks']) if (k in body) task[k] = body[k];
        if (Array.isArray(body.assigneeIds)) task.assigneeIds = body.assigneeIds.map(person).filter(Boolean);
        if (typeof body.position === 'number') task.position = body.position;
      } else {
        return fail(403, TUTORIAL_BLOCK_MESSAGE);
      }
      task.updatedAt = new Date().toISOString();
      if (wasDone && task.status !== 'done') reopenIfCompleted(project);
      syncProject(project._id);
      return ok({ task }, 'Task updated successfully');
    }
    // comments
    m = path.match(/^\/tasks\/([^/]+)\/comments$/);
    if (method === 'post' && m) {
      const comment = { _id: nextId('comment'), taskId: m[1], authorId: { _id: me._id, name: me.name, avatar: '' }, content: body.content || '', mentions: [], createdAt: new Date().toISOString() };
      (comments[m[1]] = comments[m[1]] || []).push(comment);
      return ok({ comment }, 'Comment posted successfully', 201);
    }
    // project messages
    m = path.match(/^\/projects\/([^/]+)\/discussions$/);
    if (method === 'post' && m) {
      const d = { _id: nextId('msg'), projectId: m[1], authorId: { _id: me._id, name: me.name, avatar: '' }, content: body.content || '', mentions: [], createdAt: new Date().toISOString() };
      discussions.push(d);
      return ok({ discussion: d }, 'Message posted', 201);
    }
    // start / complete
    m = path.match(/^\/projects\/([^/]+)\/(start|complete)$/);
    if (method === 'post' && m) {
      const project = projectOf(m[1]);
      if (!project) return fail(404, 'Project not found');
      const onTeam = (project.memberIds || []).some((id) => String(id) === String(me._id));
      const you = { _id: me._id, name: me.name, avatar: '' };
      if (m[2] === 'start') {
        if (!onTeam) return fail(403, "Only the people on this project's team can start it.");
        if (project.status !== 'planning') return fail(409, 'This project has already been started.');
        Object.assign(project, { status: 'active', startedAt: new Date().toISOString(), startedBy: you });
        syncProject(project._id);
        return ok({ project: { status: 'active', startedAt: project.startedAt, startedBy: you } }, 'Project started');
      }
      if (!(onTeam || isLead(project))) return fail(403, "Only the people on this project's team, its supervisor, an Admin or the Owner can complete it.");
      if (project.status !== 'active') return fail(409, project.status === 'completed' ? 'This project is already completed.' : 'Start the project before you complete it.');
      const st = statsFor(project._id);
      if (st.total === 0) return fail(409, 'Add at least one task before you complete the project.');
      if (st.done < st.total) return fail(409, `${st.total - st.done} ${st.total - st.done === 1 ? 'task is' : 'tasks are'} still not done.`);
      Object.assign(project, { status: 'completed', completedAt: new Date().toISOString(), completedBy: you });
      syncProject(project._id);
      return ok({ project: { status: 'completed', completedAt: project.completedAt, completedBy: you } }, 'Project completed');
    }
    // project team
    m = path.match(/^\/projects\/([^/]+)\/members(?:\/([^/]+))?$/);
    if (m && ['post', 'delete'].includes(method)) {
      const project = projectOf(m[1]);
      if (!project) return fail(404, 'Project not found');
      if (!isLead(project)) return fail(403, 'Only the Owner, an Admin or the supervisor of this project can change the project team.');
      if (method === 'post') {
        const found = members.find((x) => String(x.user._id) === String(body.userId));
        if (!found) return fail(404, 'That person is not a member of this workspace.');
        if ((project.memberIds || []).map(String).includes(String(body.userId)) || String(project.supervisorId?._id) === String(body.userId)) return fail(409, 'This person is already on the project team.');
        project.memberIds.push(found.user._id);
        project.team.push({ _id: found.user._id, name: found.user.name, avatar: found.user.avatar || '', role: found.role, isSupervisor: false });
      } else {
        project.memberIds = project.memberIds.filter((id) => String(id) !== String(m[2]));
        project.team = project.team.filter((t) => String(t._id) !== String(m[2]) || t.isSupervisor);
      }
      syncProject(project._id);
      return ok({ team: project.team }, method === 'post' ? 'Person added to the project team' : 'Person removed from the project team', method === 'post' ? 201 : 200);
    }
    // invitations and members
    if (method === 'post' && /^\/workspaces\/[^/]+\/invitations$/.test(path)) {
      if (!['owner', 'admin'].includes(role)) return fail(403, 'Only an Owner or an Admin can do this.');
      if (body.role === 'admin' && role !== 'owner') return fail(403, 'Only the Workspace Owner can invite someone as an Admin.');
      const email = String(body.email || '').toLowerCase();
      const invitation = { _id: nextId('invite'), email, role: body.role || 'member', status: 'pending', token: 'sample-token', createdAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 30 * DAY).toISOString() };
      invitations.unshift(invitation);
      return ok({ status: 'invited', invitation, joinUrl: '/join?token=sample-token' }, `Invitation recorded for ${email}. Share the invite link with them; they join by opening it while signed in with that email.`, 201);
    }
    m = path.match(/^\/workspaces\/[^/]+\/invitations\/([^/]+)$/);
    if (method === 'delete' && m) {
      const i = invitations.findIndex((x) => String(x._id) === String(m[1]));
      if (i >= 0) invitations.splice(i, 1);
      return ok({}, 'Invitation revoked successfully');
    }
    if (method === 'post' && /^\/workspaces\/[^/]+\/invite-link$/.test(path)) {
      if (!['owner', 'admin'].includes(role)) return fail(403, 'Only an Owner or an Admin can do this.');
      return ok({ token: 'sample-token', expiresAt: new Date(Date.now() + 30 * DAY).toISOString(), role: 'member' }, 'Shareable invite link retrieved successfully');
    }
    m = path.match(/^\/workspaces\/[^/]+\/members\/([^/]+)$/);
    if (m && method === 'patch') {
      if (!['owner', 'admin'].includes(role)) return fail(403, 'Only an Owner or an Admin can do this.');
      const found = members.find((x) => String(x.user._id) === String(m[1]));
      if (!found) return fail(404, 'Member not found');
      found.role = body.role || found.role;
      return ok({ role: found.role }, 'Member role updated');
    }
    if (m && method === 'delete') {
      if (!['owner', 'admin'].includes(role)) return fail(403, 'Only an Owner or an Admin can do this.');
      const i = members.findIndex((x) => String(x.user._id) === String(m[1]));
      if (i >= 0) members.splice(i, 1);
      return ok({}, 'Member removed');
    }
    // notices and feedback
    m = path.match(/^\/notifications\/([^/]+)\/read$/);
    if (method === 'patch' && m) {
      const n = notifications.find((x) => String(x._id) === String(m[1]));
      if (n) n.readAt = new Date().toISOString();
      return ok({ notification: n }, 'Notification marked as read');
    }
    if (method === 'patch' && path === '/notifications/read-all') {
      notifications.forEach((n) => { n.readAt = n.readAt || new Date().toISOString(); });
      return ok({ updatedCount: notifications.length }, 'All notifications marked as read');
    }
    if (method === 'post' && path === '/feedback') return ok({ id: nextId('feedback') }, 'Thank you! Your note was sent.', 201);
    return fail(403, TUTORIAL_BLOCK_MESSAGE);
  };

  const normalise = (path) =>
    path
      .replace(/^\/workspaces\/[^/]+/, '/workspaces/:ws')
      .replace(new RegExp(`^/projects/${ids.site}`), '/projects/:site')
      .replace(new RegExp(`^/projects/${ids.app}`), '/projects/:app')
      .replace(new RegExp(`^/tasks/${ids.t3}`), '/tasks/:t3')
      .replace(/^(\/workspaces\/:ws\/leaderboard)$/, '$1');

  const handle = (method, rawUrl, params, body) => {
    const [pathOnly, queryString] = String(rawUrl).split('?');
    const q = { ...Object.fromEntries(new URLSearchParams(queryString || '')), ...(params || {}) };
    const path = pathOnly.replace(/\/+$/, '') || '/';
    if (method === 'get') {
      let key = normalise(path);
      if (key === '/workspaces/:ws/leaderboard') key = `${key}/${['week', 'month', 'all'].includes(q.period) ? q.period : 'week'}`;
      return read(key, path, q);
    }
    return write(method, path, body || {});
  };

  return { handle, me };
};

// The function axios calls instead of going to the network
export const createDemoAdapter = (role) => {
  const server = createDemoServer(role);
  const adapter = async (config) => {
    const method = String(config.method || 'get').toLowerCase();
    let body = config.data;
    if (typeof body === 'string') {
      try { body = JSON.parse(body); } catch { body = {}; }
    }
    const result = server.handle(method, config.url || '', config.params, body);
    const response = { data: result.body, status: result.status, statusText: result.status < 400 ? 'OK' : 'Error', headers: {}, config, request: {} };
    if (result.status >= 400) {
      throw new AxiosError(result.body.message, result.status >= 500 ? 'ERR_BAD_RESPONSE' : 'ERR_BAD_REQUEST', config, {}, response);
    }
    return response;
  };
  adapter.isDemo = true;
  adapter.me = server.me;
  return adapter;
};
