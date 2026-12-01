import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import ProjectTeam from './ProjectTeam';
import api from '../../api/axios';

vi.mock('../../api/axios', () => ({ default: { post: vi.fn(), delete: vi.fn() } }));
vi.mock('../ui/ConfirmDialog', () => ({ useConfirm: () => vi.fn().mockResolvedValue(true) }));

const workspaceMembers = [
  { membershipId: '1', role: 'owner', user: { _id: 'o1', name: 'Olivia Owner' } },
  { membershipId: '2', role: 'member', user: { _id: 's1', name: 'Sam Supervisor' } },
  { membershipId: '3', role: 'member', user: { _id: 't1', name: 'Tina Team' } },
  { membershipId: '4', role: 'member', user: { _id: 't2', name: 'Tom Team' } },
];
const baseProject = {
  _id: 'p1', isArchived: false,
  team: [
    { _id: 's1', name: 'Sam Supervisor', role: 'member', isSupervisor: true },
    { _id: 't1', name: 'Tina Team', role: 'member', isSupervisor: false },
  ],
};
const renderTeam = (props = {}) => render(<ProjectTeam project={baseProject} workspaceMembers={workspaceMembers} canManage onTeamChange={vi.fn()} {...props} />);
beforeEach(() => vi.clearAllMocks());

describe('project team', () => {
  it('lists the supervisor first with a label, and the added people', () => {
    renderTeam();
    const items = screen.getAllByRole('listitem');
    expect(within(items[0]).getByText('Sam Supervisor')).toBeInTheDocument();
    expect(within(items[0]).getByText('Supervisor')).toBeInTheDocument();
    expect(within(items[1]).getByText('Tina Team')).toBeInTheDocument();
    expect(screen.getByText('Project team (2)')).toBeInTheDocument();
  });

  it('shows no buttons to people who may not manage the team', () => {
    renderTeam({ canManage: false });
    expect(screen.queryByRole('button', { name: 'Add team members' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Remove Tina Team/ })).not.toBeInTheDocument();
    expect(screen.getByText('Tina Team')).toBeInTheDocument();
  });

  it('hides the buttons on an archived project and says why', () => {
    renderTeam({ project: { ...baseProject, isArchived: true } });
    expect(screen.queryByRole('button', { name: 'Add team members' })).not.toBeInTheDocument();
    expect(screen.getByText(/This project is archived/)).toBeInTheDocument();
  });

  it('the picker lists only workspace people who are not on the project yet, and can search', () => {
    renderTeam();
    fireEvent.click(screen.getByRole('button', { name: 'Add team members' }));
    const dialog = screen.getByRole('dialog');
    const names = within(dialog).getAllByRole('checkbox').map((c) => c.closest('label').textContent);
    expect(names.join(' ')).toMatch(/Olivia Owner/);
    expect(names.join(' ')).toMatch(/Tom Team/);
    expect(names.join(' ')).not.toMatch(/Tina Team|Sam Supervisor/);
    fireEvent.change(within(dialog).getByLabelText('Search by name'), { target: { value: 'tom' } });
    expect(within(dialog).getAllByRole('checkbox')).toHaveLength(1);
  });

  it('adds several people with one request each and updates the list', async () => {
    const onTeamChange = vi.fn();
    api.post.mockResolvedValue({ data: { data: { team: [...baseProject.team, { _id: 't2', name: 'Tom Team', role: 'member', isSupervisor: false }] } } });
    renderTeam({ onTeamChange });
    fireEvent.click(screen.getByRole('button', { name: 'Add team members' }));
    const dialog = screen.getByRole('dialog');
    fireEvent.click(within(dialog).getByLabelText(/Tom Team/));
    fireEvent.click(within(dialog).getByLabelText(/Olivia Owner/));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Add 2 people' }));
    await waitFor(() => expect(api.post).toHaveBeenCalledTimes(2));
    expect(api.post).toHaveBeenCalledWith('/projects/p1/members', { userId: 't2' });
    expect(api.post).toHaveBeenCalledWith('/projects/p1/members', { userId: 'o1' });
    await waitFor(() => expect(onTeamChange).toHaveBeenCalled());
  });

  it('keeps the picker open and names the person who could not be added', async () => {
    api.post.mockRejectedValue({ response: { status: 409, data: { message: 'This person is already on the project team.' } } });
    renderTeam();
    fireEvent.click(screen.getByRole('button', { name: 'Add team members' }));
    const dialog = screen.getByRole('dialog');
    fireEvent.click(within(dialog).getByLabelText(/Tom Team/));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Add 1 person' }));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Tom Team was not added');
  });

  it('removes a person after confirming, but never offers it for the supervisor', async () => {
    const onTeamChange = vi.fn();
    api.delete.mockResolvedValue({ data: { data: { team: [baseProject.team[0]] } } });
    renderTeam({ onTeamChange });
    expect(screen.queryByRole('button', { name: /Remove Sam Supervisor/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Remove Tina Team from the project' }));
    await waitFor(() => expect(api.delete).toHaveBeenCalledWith('/projects/p1/members/t1'));
    await waitFor(() => expect(onTeamChange).toHaveBeenCalledWith([baseProject.team[0]]));
    expect(await screen.findByText('Tina Team was taken off the project.')).toBeInTheDocument();
  });
});
