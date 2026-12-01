import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { CreateTaskModal } from './CreateTaskModal';
import api from '../../api/axios';

vi.mock('../../api/axios', () => ({ default: { post: vi.fn(), get: vi.fn() } }));

const members = [
  { membershipId: '1', role: 'owner', user: { _id: 'o1', name: 'Olivia Owner' } },
  { membershipId: '2', role: 'member', user: { _id: 't1', name: 'Tina Team' } },
  { membershipId: '3', role: 'member', user: { _id: 't2', name: 'Tom Other' } },
];
const projects = [{ _id: 'p1', name: 'Website' }, { _id: 'p2', name: 'Mobile app' }];
beforeEach(() => vi.clearAllMocks());

describe('create task window', () => {
  it('lists the workspace people to assign (members come with a "user" field)', () => {
    render(<CreateTaskModal isOpen onClose={vi.fn()} projects={projects} workspaceMembers={members} />);
    expect(screen.getByRole('button', { name: 'Olivia Owner' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tina Team' })).toBeInTheDocument();
  });

  it('with a locked project it shows the project name, not a choice', () => {
    render(<CreateTaskModal isOpen onClose={vi.fn()} projects={[projects[0]]} defaultProjectId="p1" lockProject workspaceMembers={members} />);
    expect(screen.getByTestId('locked-project')).toHaveTextContent('Website');
    expect(screen.queryByRole('combobox', { name: /project/i })).not.toBeInTheDocument();
  });

  it('puts the people on the project first, under their own heading', () => {
    render(<CreateTaskModal isOpen onClose={vi.fn()} projects={[projects[0]]} defaultProjectId="p1" lockProject workspaceMembers={members} projectTeamIds={['t1']} />);
    const onProject = screen.getByRole('group', { name: 'On this project' });
    expect(within(onProject).getByRole('button', { name: 'Tina Team' })).toBeInTheDocument();
    const others = screen.getByRole('group', { name: 'Others in the workspace' });
    expect(within(others).getByRole('button', { name: 'Tom Other' })).toBeInTheDocument();
    expect(within(onProject).queryByRole('button', { name: 'Tom Other' })).not.toBeInTheDocument();
  });

  it('creates the task in the locked project with the chosen people and tells the page', async () => {
    const onCreated = vi.fn();
    const onClose = vi.fn();
    api.post.mockResolvedValue({ data: { data: { task: { _id: 'k1', title: 'Write the plan', projectId: 'p1' } } } });
    render(<CreateTaskModal isOpen onClose={onClose} projects={[projects[0]]} defaultProjectId="p1" lockProject workspaceMembers={members} projectTeamIds={['t1']} onCreated={onCreated} />);
    fireEvent.change(screen.getByLabelText(/Task Title/), { target: { value: 'Write the plan' } });
    fireEvent.click(screen.getByRole('button', { name: 'Tina Team' }));
    fireEvent.click(screen.getByRole('button', { name: /Create Task/i }));
    await waitFor(() => expect(api.post).toHaveBeenCalled());
    expect(api.post.mock.calls[0][0]).toBe('/projects/p1/tasks');
    expect(api.post.mock.calls[0][1]).toMatchObject({ title: 'Write the plan', assigneeIds: ['t1'] });
    await waitFor(() => expect(onCreated).toHaveBeenCalledWith(expect.objectContaining({ _id: 'k1' })));
    expect(onClose).toHaveBeenCalled();
  });
});
