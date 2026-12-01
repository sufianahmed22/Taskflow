import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProjectDetailsPage from './ProjectDetailsPage';
import api from '../api/axios';

let mockUser;
let mockRole;
let socketHandlers;
const mockSocket = { on: (ev, fn) => { socketHandlers[ev] = fn; }, off: vi.fn() };
vi.mock('../api/axios', () => ({ default: { get: vi.fn(), post: vi.fn(), delete: vi.fn(), patch: vi.fn() } }));
vi.mock('../context/AuthContext', () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock('../context/SocketContext', () => ({ useSocket: () => ({ socket: mockSocket }) }));
vi.mock('../context/WorkspaceContext', () => ({
  useWorkspace: () => ({
    currentWorkspace: { _id: 'w1', name: 'Acme', role: mockRole },
    members: [
      { membershipId: '1', role: 'owner', user: { _id: 'o1', name: 'Olivia Owner' } },
      { membershipId: '2', role: 'member', user: { _id: 's1', name: 'Sam Supervisor' } },
      { membershipId: '3', role: 'member', user: { _id: 't1', name: 'Tina Team' } },
      { membershipId: '4', role: 'member', user: { _id: 't2', name: 'Tom Other' } },
    ],
  }),
}));
vi.mock('../components/ui/ConfirmDialog', () => ({ useConfirm: () => vi.fn().mockResolvedValue(true) }));
vi.mock('../components/kanban/TaskDetailSection', () => ({ TaskDetailSection: () => null }));
vi.mock('../components/project/ProjectDiscussionSection', () => ({ ProjectDiscussionSection: () => null }));

const project = (over = {}) => ({
  _id: 'p1', name: 'Website', description: '', status: 'active', color: '#6366f1', isArchived: false, createdAt: '2026-10-01T00:00:00Z',
  createdBy: { _id: 'o1', name: 'Olivia Owner', email: 'o@x.com' },
  supervisorId: { _id: 's1', name: 'Sam Supervisor', email: 's@x.com' },
  taskStats: { total: 0, todo: 0, inProgress: 0, inReview: 0, done: 0, progress: 0 },
  memberIds: ['t1'],
  team: [
    { _id: 's1', name: 'Sam Supervisor', role: 'member', isSupervisor: true },
    { _id: 't1', name: 'Tina Team', role: 'member', isSupervisor: false },
  ],
  ...over,
});
const renderPage = () => render(
  <MemoryRouter initialEntries={['/projects/p1']}>
    <Routes><Route path="/projects/:projectId" element={<ProjectDetailsPage />} /></Routes>
  </MemoryRouter>
);
const load = (p = project()) => api.get.mockImplementation((url) => Promise.resolve({ data: { data: url.endsWith('/tasks') ? { tasks: [] } : { project: p } } }));

beforeEach(() => {
  vi.clearAllMocks();
  socketHandlers = {};
  mockUser = { _id: 'o1', name: 'Olivia Owner' };
  mockRole = 'owner';
  load();
});

describe('project details: New task', () => {
  it('shows "New task" to the Owner and opens the create window with the project locked', async () => {
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: /New task/i }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByTestId('locked-project')).toHaveTextContent('Website');
    expect(within(dialog).getByRole('group', { name: 'On this project' })).toBeInTheDocument();
  });

  it('does NOT show "New task" to a team member or to another project\'s supervisor', async () => {
    mockUser = { _id: 't1' }; mockRole = 'member';
    const { unmount } = renderPage();
    await screen.findAllByText('Website');
    expect(screen.queryByRole('button', { name: /New task/i })).not.toBeInTheDocument();
    unmount();
    mockUser = { _id: 'other-sup' };
    renderPage();
    await screen.findAllByText('Website');
    expect(screen.queryByRole('button', { name: /New task/i })).not.toBeInTheDocument();
  });

  it('shows it to an Admin and to the supervisor of the project', async () => {
    mockUser = { _id: 'a1' }; mockRole = 'admin';
    const { unmount } = renderPage();
    expect(await screen.findByRole('button', { name: /New task/i })).toBeInTheDocument();
    unmount();
    mockUser = { _id: 's1' }; mockRole = 'member';
    renderPage();
    expect(await screen.findByRole('button', { name: /New task/i })).toBeInTheDocument();
  });

  it('hides it for the SuperAdmin and on an archived project', async () => {
    mockUser = { _id: 'sa', isSuperAdmin: true }; mockRole = undefined;
    const { unmount } = renderPage();
    await screen.findAllByText('Website');
    expect(screen.queryByRole('button', { name: /New task/i })).not.toBeInTheDocument();
    unmount();
    mockUser = { _id: 'o1' }; mockRole = 'owner';
    load(project({ isArchived: true }));
    renderPage();
    await screen.findAllByText('Website');
    expect(screen.queryByRole('button', { name: /New task/i })).not.toBeInTheDocument();
  });

  it('a task made by someone else shows up live in the list', async () => {
    renderPage();
    await screen.findAllByText('Website');
    expect(screen.queryByText('Fresh task')).not.toBeInTheDocument();
    socketHandlers['task:created']({ _id: 'k9', title: 'Fresh task', projectId: 'p1', status: 'todo', priority: 'medium', assigneeIds: [] });
    expect(await screen.findByText('Fresh task')).toBeInTheDocument();
    socketHandlers['task:created']({ _id: 'k10', title: 'Other project task', projectId: 'p2', status: 'todo', priority: 'medium', assigneeIds: [] });
    await waitFor(() => expect(screen.queryByText('Other project task')).not.toBeInTheDocument());
  });
});

describe('project details: start and complete', () => {
  it('a team member starts a project that is not started, then the page shows it in progress', async () => {
    mockUser = { _id: 't1' }; mockRole = 'member';
    load(project({ status: 'planning' }));
    api.post.mockResolvedValue({ data: { data: { project: { status: 'active', startedAt: '2026-10-02T00:00:00Z', startedBy: { _id: 't1', name: 'Tina Team' } } } } });
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: 'Start project' }));
    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/projects/p1/start'));
    expect(await screen.findByText('In progress')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Start project' })).not.toBeInTheDocument();
  });
  it('the status changes live when someone else completes it', async () => {
    load(project({ status: 'active' }));
    renderPage();
    await screen.findByText('In progress');
    socketHandlers['project:updated']({ projectId: 'p1', status: 'completed', completedAt: '2026-10-03T00:00:00Z', completedBy: { _id: 's1', name: 'Sam Supervisor' } });
    expect(await screen.findByText('Completed by Sam Supervisor', { exact: false })).toBeInTheDocument();
    socketHandlers['project:updated']({ projectId: 'other', status: 'planning' });
    expect(screen.queryByText('Not started')).not.toBeInTheDocument();
  });
});

describe('project details: team buttons', () => {
  const openTeam = async () => {
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: /Project Team & Supervisor/ }));
  };
  it('the Owner, an Admin and the supervisor of this project see the add button', async () => {
    for (const [u, r] of [[{ _id: 'o1' }, 'owner'], [{ _id: 'a1' }, 'admin'], [{ _id: 's1' }, 'member']]) {
      mockUser = u; mockRole = r;
      const { unmount } = render(
        <MemoryRouter initialEntries={['/projects/p1']}><Routes><Route path="/projects/:projectId" element={<ProjectDetailsPage />} /></Routes></MemoryRouter>
      );
      fireEvent.click(await screen.findByRole('button', { name: /Project Team & Supervisor/ }));
      expect(await screen.findByRole('button', { name: 'Add team members' })).toBeInTheDocument();
      unmount();
    }
  });
  it('a plain team member and another project\'s supervisor see the list without buttons', async () => {
    mockUser = { _id: 't2' }; mockRole = 'member';
    await openTeam();
    expect(await screen.findByText('Tina Team')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add team members' })).not.toBeInTheDocument();
  });
});
