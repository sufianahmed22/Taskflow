import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ProjectProgress from './ProjectProgress';
import api from '../../api/axios';

vi.mock('../../api/axios', () => ({ default: { post: vi.fn() } }));
const confirmMock = vi.fn();
vi.mock('../ui/ConfirmDialog', () => ({ useConfirm: () => confirmMock }));

const base = (over = {}) => ({
  _id: 'p1', status: 'active', isArchived: false, memberIds: ['t1'], supervisorId: { _id: 's1' },
  taskStats: { total: 3, done: 3 }, ...over,
});
const view = (project, user = { _id: 't1' }, role = 'member', onChange = vi.fn()) =>
  render(<ProjectProgress project={project} user={user} workspaceRole={role} onChange={onChange} />);
beforeEach(() => { vi.clearAllMocks(); confirmMock.mockResolvedValue(true); });

describe('start button', () => {
  it('is shown only to people on the team while the project is not started', () => {
    view(base({ status: 'planning' }));
    expect(screen.getByText('Not started')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start project' })).toBeInTheDocument();
  });
  it('is not shown to the supervisor, Owner or Admin who are not on the team, or to the SuperAdmin', () => {
    for (const [u, r] of [[{ _id: 's1' }, 'member'], [{ _id: 'o1' }, 'owner'], [{ _id: 'a1' }, 'admin'], [{ _id: 't1', isSuperAdmin: true }, undefined]]) {
      const { unmount } = view(base({ status: 'planning' }), u, r);
      expect(screen.queryByRole('button', { name: 'Start project' })).not.toBeInTheDocument();
      unmount();
    }
  });
  it('is not shown on an archived project or once started', () => {
    const { unmount } = view(base({ status: 'planning', isArchived: true }));
    expect(screen.queryByRole('button', { name: 'Start project' })).not.toBeInTheDocument();
    unmount();
    view(base({ status: 'active' }));
    expect(screen.queryByRole('button', { name: 'Start project' })).not.toBeInTheDocument();
  });
  it('calls the server and passes the new fields up', async () => {
    const onChange = vi.fn();
    api.post.mockResolvedValue({ data: { data: { project: { status: 'active' } } } });
    view(base({ status: 'planning' }), { _id: 't1' }, 'member', onChange);
    fireEvent.click(screen.getByRole('button', { name: 'Start project' }));
    await waitFor(() => expect(onChange).toHaveBeenCalledWith({ status: 'active' }));
    expect(api.post).toHaveBeenCalledWith('/projects/p1/start');
  });
  it('shows a plain message when the server refuses', async () => {
    api.post.mockRejectedValue({ response: { status: 409, data: { message: 'This project has already been started.' } } });
    view(base({ status: 'planning' }));
    fireEvent.click(screen.getByRole('button', { name: 'Start project' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/already been started|Someone else changed/);
  });
});

describe('complete button', () => {
  it('is shown to the team, the supervisor, an Admin and the Owner while in progress', () => {
    for (const [u, r] of [[{ _id: 't1' }, 'member'], [{ _id: 's1' }, 'member'], [{ _id: 'a1' }, 'admin'], [{ _id: 'o1' }, 'owner']]) {
      const { unmount } = view(base(), u, r);
      expect(screen.getByRole('button', { name: 'Complete project' })).toBeEnabled();
      unmount();
    }
  });
  it('is not shown to a plain workspace member who is not on the project, or to the SuperAdmin', () => {
    for (const [u, r] of [[{ _id: 'x9' }, 'member'], [{ _id: 'sa', isSuperAdmin: true }, undefined]]) {
      const { unmount } = view(base(), u, r);
      expect(screen.queryByRole('button', { name: 'Complete project' })).not.toBeInTheDocument();
      unmount();
    }
  });
  it('is disabled with a reason while tasks are open or there are no tasks', () => {
    const { unmount } = view(base({ taskStats: { total: 3, done: 1 } }));
    expect(screen.getByRole('button', { name: 'Complete project' })).toBeDisabled();
    expect(screen.getByText('2 tasks are not done yet.')).toBeInTheDocument();
    unmount();
    view(base({ taskStats: { total: 0, done: 0 } }));
    expect(screen.getByRole('button', { name: 'Complete project' })).toBeDisabled();
    expect(screen.getByText(/Add at least one task/)).toBeInTheDocument();
  });
  it('asks first, then completes; saying no does nothing', async () => {
    confirmMock.mockResolvedValueOnce(false);
    const onChange = vi.fn();
    api.post.mockResolvedValue({ data: { data: { project: { status: 'completed' } } } });
    view(base(), { _id: 't1' }, 'member', onChange);
    fireEvent.click(screen.getByRole('button', { name: 'Complete project' }));
    await waitFor(() => expect(confirmMock).toHaveBeenCalled());
    expect(api.post).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Complete project' }));
    await waitFor(() => expect(onChange).toHaveBeenCalledWith({ status: 'completed' }));
    expect(api.post).toHaveBeenCalledWith('/projects/p1/complete');
  });
  it('is not shown once the project is completed; the status line says who finished it', () => {
    view(base({ status: 'completed', completedBy: { name: 'Sam' }, completedAt: '2026-10-03T00:00:00Z' }));
    expect(screen.queryByRole('button', { name: 'Complete project' })).not.toBeInTheDocument();
    expect(screen.getByText(/Completed by Sam/)).toBeInTheDocument();
  });
});
