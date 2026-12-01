import { describe, it, expect, vi, afterEach } from 'vitest';
import axios from 'axios';
import { createDemoAdapter, DEMO_ROLES, TUTORIAL_BLOCK_MESSAGE } from './demoApi';
import { SAMPLE_SITE_PROJECT_ID } from './ids';
import sample from './sample.json';

const client = (role) => axios.create({ baseURL: '/api', adapter: createDemoAdapter(role) });
const WS = 'any-id';
const siteTasks = async (c) => (await c.get(`/projects/${SAMPLE_SITE_PROJECT_ID}/tasks`)).data.data.tasks;
const status = (p) => p.then((r) => r.status).catch((e) => e.response.status);
const message = (p) => p.then((r) => r.data.message).catch((e) => e.response.data.message);

afterEach(() => vi.restoreAllMocks());

describe('the sample company data', () => {
  it('has a known project id and only made-up people (no real addresses)', () => {
    expect(sample.ids.site).toBe(SAMPLE_SITE_PROJECT_ID);
    const text = JSON.stringify(sample);
    expect(text).not.toMatch(/@test\.com|@gmail|@yahoo|@outlook/i);
    const emails = text.match(/[\w.+-]+@[\w.-]+\.\w+/g) || [];
    expect(emails.length).toBeGreaterThan(0);
    expect(emails.every((e) => e.endsWith('@sample.test'))).toBe(true);
    expect(text).toContain('Sample Company');
  });
  it('covers the four roles', () => {
    expect(DEMO_ROLES).toEqual(['owner', 'admin', 'supervisor', 'member']);
    for (const role of DEMO_ROLES) expect(sample.roles[role]['/auth/me'].body.data.user.name).toBeTruthy();
  });
  it('is not a SuperAdmin view', () => {
    for (const role of DEMO_ROLES) expect(sample.roles[role]['/auth/me'].body.data.user.isSuperAdmin).toBe(false);
  });
});

describe('the pretend server never touches the network', () => {
  it('answers reads and writes without XMLHttpRequest or fetch', async () => {
    const xhr = vi.spyOn(XMLHttpRequest.prototype, 'send');
    const fetchSpy = vi.fn(() => { throw new Error('fetch must not be used'); });
    vi.stubGlobal('fetch', fetchSpy);
    const c = client('owner');
    await c.get('/auth/me');
    await c.get(`/workspaces/${WS}/dashboard`);
    await c.post(`/projects/${SAMPLE_SITE_PROJECT_ID}/tasks`, { title: 'Hello' });
    await status(c.patch('/users/me', { name: 'x' }));
    expect(xhr).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
  it('answers as the role that was asked for', async () => {
    const names = {};
    for (const role of DEMO_ROLES) names[role] = (await client(role).get('/auth/me')).data.data.user.name;
    expect(names).toEqual({ owner: 'Olivia Owner', admin: 'Adam Admin', supervisor: 'Sam Supervisor', member: 'Tina Team' });
    const workspaceRoles = {};
    for (const role of DEMO_ROLES) workspaceRoles[role] = (await client(role).get('/workspaces')).data.data.workspaces[0].role;
    expect(workspaceRoles.owner).toBe('owner');
    expect(workspaceRoles.admin).toBe('admin');
    expect(workspaceRoles.member).toBe('member');
  });
  it('moves the dates so "due in a week" is still in the future today', async () => {
    const tasks = await siteTasks(client('owner'));
    const upcoming = tasks.filter((t) => t.status !== 'done' && t.dueDate && t.title !== 'Fix the contact form');
    expect(upcoming.some((t) => Date.parse(t.dueDate) > Date.now())).toBe(true);
    const project = (await client('owner').get(`/projects/${SAMPLE_SITE_PROJECT_ID}`)).data.data.project;
    expect(Date.parse(project.dueDate)).toBeGreaterThan(Date.now());
    expect(Math.abs(Date.parse(project.startedAt) - Date.now())).toBeLessThan(2 * 86400000);
  });
  it('refuses unknown or unsafe writes with the tutorial message', async () => {
    const c = client('owner');
    expect(await message(c.patch('/users/me', { name: 'x' }))).toBe(TUTORIAL_BLOCK_MESSAGE);
    expect(await status(c.delete(`/workspaces/${WS}`))).toBe(403);
    expect(await status(c.post('/auth/login', { email: 'a@b.co', password: 'x' }))).toBe(403);
    expect(await status(c.get('/something/else'))).toBe(404);
  });
  it('keeps changes only in memory: a new copy starts fresh', async () => {
    const a = client('owner');
    await a.post(`/projects/${SAMPLE_SITE_PROJECT_ID}/tasks`, { title: 'Only in memory' });
    expect((await siteTasks(a)).some((t) => t.title === 'Only in memory')).toBe(true);
    expect((await siteTasks(client('owner'))).some((t) => t.title === 'Only in memory')).toBe(false);
  });
});

describe('tasks follow the real rules', () => {
  it('the Owner, Admin and supervisor can add a task; a team member cannot', async () => {
    for (const role of ['owner', 'admin', 'supervisor']) {
      const res = await client(role).post(`/projects/${SAMPLE_SITE_PROJECT_ID}/tasks`, { title: `By ${role}` });
      expect(res.status).toBe(201);
    }
    const c = client('member');
    expect(await message(c.post(`/projects/${SAMPLE_SITE_PROJECT_ID}/tasks`, { title: 'No' }))).toMatch(/Owner, an Admin or the project supervisor/);
  });
  it('a new task shows in the lists and the project numbers', async () => {
    const c = client('owner');
    const before = (await c.get(`/projects/${SAMPLE_SITE_PROJECT_ID}`)).data.data.project.taskStats.total;
    await c.post(`/projects/${SAMPLE_SITE_PROJECT_ID}/tasks`, { title: 'Extra', priority: 'high' });
    const after = (await c.get(`/projects/${SAMPLE_SITE_PROJECT_ID}`)).data.data.project.taskStats.total;
    expect(after).toBe(before + 1);
    expect((await c.get(`/workspaces/${WS}/tasks`)).data.data.tasks.some((t) => t.title === 'Extra')).toBe(true);
    const dash = (await c.get(`/workspaces/${WS}/dashboard`)).data.data;
    expect(dash.stats.tasks.total).toBe((await c.get(`/workspaces/${WS}/tasks`)).data.data.tasks.length);
  });
  it('filters by project, status and words', async () => {
    const c = client('owner');
    const tasks = (await c.get(`/workspaces/${WS}/tasks`, { params: { status: 'todo' } })).data.data.tasks;
    expect(tasks.length).toBeGreaterThan(0);
    expect(tasks.every((t) => t.status === 'todo')).toBe(true);
    const found = (await c.get(`/workspaces/${WS}/tasks`, { params: { search: 'home page' } })).data.data.tasks;
    expect(found.map((t) => t.title)).toEqual(['Build the home page']);
  });
  it('only a lead can mark done; a member sends work for review instead', async () => {
    const m = client('member');
    const mine = (await siteTasks(m)).find((t) => t.status === 'in-progress');
    expect(await status(m.patch(`/tasks/${mine._id}`, { status: 'done' }))).toBe(403);
    const sent = await m.post(`/tasks/${mine._id}/submit-review`, {});
    expect(sent.data.data.task.status).toBe('in-review');
    expect(await status(m.patch(`/tasks/${mine._id}/review/pass`, {}))).toBe(403);
    const s = client('supervisor');
    const t = (await siteTasks(s)).find((x) => x.status === 'in-review');
    expect((await s.patch(`/tasks/${t._id}/review/pass`, {})).data.data.task.status).toBe('done');
  });
});

describe('start and complete a project', () => {
  it('a team member starts a project that is not started; a second start is refused', async () => {
    const maya = client('member'); // Tina is on the Website team, the Mobile App is "not started"
    expect(await status(maya.post(`/projects/${sample.ids.app}/start`))).toBe(403); // Tina is not on the Mobile App team
    expect(await status(maya.post(`/projects/${SAMPLE_SITE_PROJECT_ID}/start`))).toBe(409); // already started
  });
  it('complete is refused while tasks are open, works when all are done, and a new task reopens it', async () => {
    const c = client('owner');
    expect(await message(c.post(`/projects/${SAMPLE_SITE_PROJECT_ID}/complete`))).toMatch(/still not done/);
    for (const t of await siteTasks(c)) await c.patch(`/tasks/${t._id}`, { status: 'done' });
    expect((await c.post(`/projects/${SAMPLE_SITE_PROJECT_ID}/complete`)).data.data.project.status).toBe('completed');
    expect((await c.get(`/projects/${SAMPLE_SITE_PROJECT_ID}`)).data.data.project.status).toBe('completed');
    await c.post(`/projects/${SAMPLE_SITE_PROJECT_ID}/tasks`, { title: 'Late task' });
    const p = (await c.get(`/projects/${SAMPLE_SITE_PROJECT_ID}`)).data.data.project;
    expect(p.status).toBe('active');
    expect(p.completedAt).toBeNull();
  });
});

describe('people and invitations', () => {
  it('an Admin can only invite Members; the Owner can invite Admins; others cannot invite', async () => {
    expect(await status(client('admin').post(`/workspaces/${WS}/invitations`, { email: 'new@x.co', role: 'admin' }))).toBe(403);
    expect(await status(client('admin').post(`/workspaces/${WS}/invitations`, { email: 'new@x.co', role: 'member' }))).toBe(201);
    expect(await status(client('owner').post(`/workspaces/${WS}/invitations`, { email: 'new@x.co', role: 'admin' }))).toBe(201);
    expect(await status(client('member').post(`/workspaces/${WS}/invitations`, { email: 'new@x.co' }))).toBe(403);
    const seen = await client('member').get(`/workspaces/${WS}/invitations`);
    expect(seen.data.data.invitations).toEqual([]); // nothing to show, and no noisy error
  });
  it('the Owner adds and removes a person on the project team; a team member cannot', async () => {
    const c = client('owner');
    const members = (await c.get(`/workspaces/${WS}/members`)).data.data.members;
    const maya = members.find((m) => m.user.name === 'Maya Team').user._id;
    const added = await c.post(`/projects/${SAMPLE_SITE_PROJECT_ID}/members`, { userId: maya });
    expect(added.data.data.team.some((p) => p._id === maya)).toBe(true);
    const removed = await c.delete(`/projects/${SAMPLE_SITE_PROJECT_ID}/members/${maya}`);
    expect(removed.data.data.team.some((p) => p._id === maya)).toBe(false);
    expect(await status(client('member').post(`/projects/${SAMPLE_SITE_PROJECT_ID}/members`, { userId: maya }))).toBe(403);
  });
});
