import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within, fireEvent, waitFor } from '@testing-library/react';
import MembersPage from './MembersPage';
import { roleChoices, roleOptionsFor } from '../utils/roles';

let mockUser;
let mockRole;
const ctx = {
  inviteByEmail: vi.fn(), getInviteLink: vi.fn(), revokeInvite: vi.fn(), updateMemberRole: vi.fn(), removeMember: vi.fn(),
};
const members = [
  { membershipId: 'm1', role: 'owner', joinedAt: '2026-01-01', user: { _id: 'o1', name: 'Olivia Owner', email: 'o@x.com' } },
  { membershipId: 'm2', role: 'admin', joinedAt: '2026-01-02', user: { _id: 'a1', name: 'Adam Admin', email: 'a@x.com' } },
  { membershipId: 'm3', role: 'member', joinedAt: '2026-01-03', user: { _id: 't1', name: 'Tina Team', email: 't@x.com' } },
];
vi.mock('../context/AuthContext', () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock('../context/WorkspaceContext', () => ({
  useWorkspace: () => ({
    currentWorkspace: { _id: 'w1', name: 'Acme', role: mockRole, ownerId: { _id: 'o1' } },
    members, invitations: [{ _id: 'i1', email: 'new@x.com', role: 'member', expiresAt: '2026-12-01' }], ...ctx,
  }),
}));
vi.mock('../components/ui/ConfirmDialog', () => ({ useConfirm: () => vi.fn().mockResolvedValue(true) }));

beforeEach(() => {
  vi.clearAllMocks();
  ctx.getInviteLink.mockResolvedValue({ success: true, url: 'http://x/join?token=abc' });
  ctx.inviteByEmail.mockResolvedValue({ success: true, message: 'Invitation sent' });
  ctx.updateMemberRole.mockResolvedValue({ success: true });
  mockUser = { _id: 'o1', name: 'Olivia Owner' };
  mockRole = 'owner';
});

describe('role choices', () => {
  it('Owner may give Member or Admin and never Owner; Admin only Member; others nothing', () => {
    expect(roleChoices('owner')).toEqual(['member', 'admin']);
    expect(roleChoices('admin')).toEqual(['member']);
    expect(roleChoices('member')).toEqual([]);
    expect(roleOptionsFor('admin', 'admin')).toEqual([{ value: 'member', disabled: false }, { value: 'admin', disabled: true }]);
  });
});

describe('Members page', () => {
  it('shows people, the invite link and waiting invitations to the Owner', async () => {
    render(<MembersPage />);
    expect(screen.getByRole('heading', { name: 'Members' })).toBeInTheDocument();
    expect(screen.getByText('Tina Team')).toBeInTheDocument();
    expect(screen.getByText('new@x.com')).toBeInTheDocument();
    expect(await screen.findByText('http://x/join?token=abc')).toBeInTheDocument();
  });

  it('refuses team members and supervisors', () => {
    mockRole = 'member';
    mockUser = { _id: 't1' };
    render(<MembersPage />);
    expect(screen.getByRole('alert')).toHaveTextContent('Only an Owner or an Admin can open the Members page.');
    expect(screen.queryByText('Tina Team')).not.toBeInTheDocument();
  });

  it('Owner can invite as Member or Admin but is never offered Owner', () => {
    render(<MembersPage />);
    fireEvent.click(screen.getByRole('button', { name: /Invite member/i }));
    const select = screen.getByLabelText('Role');
    const values = within(select).getAllByRole('option').map((o) => o.value);
    expect(values).toEqual(['member', 'admin']);
  });

  it('Admin is offered no role choice when inviting (Member only) and cannot make Admins', async () => {
    mockRole = 'admin';
    mockUser = { _id: 'a1' };
    render(<MembersPage />);
    fireEvent.click(screen.getByRole('button', { name: /Invite member/i }));
    expect(screen.queryByLabelText('Role')).not.toBeInTheDocument();
    expect(screen.getByText(/Only the Owner can invite an Admin/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Email address/), { target: { value: 'z@x.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send invite' }));
    await waitFor(() => expect(ctx.inviteByEmail).toHaveBeenCalledWith('z@x.com', 'member'));
  });

  it('role dropdown: Owner row has no dropdown; Admin viewer only gets Member', () => {
    mockRole = 'admin';
    mockUser = { _id: 'a1' };
    render(<MembersPage />);
    expect(screen.queryByLabelText('Role of Olivia Owner')).not.toBeInTheDocument();
    const select = screen.getByLabelText('Role of Tina Team');
    const options = within(select).getAllByRole('option').filter((o) => !o.disabled).map((o) => o.value);
    expect(options).toEqual(['member']);
  });

  it('changes a role and searches by name', async () => {
    render(<MembersPage />);
    fireEvent.change(screen.getByLabelText('Role of Tina Team'), { target: { value: 'admin' } });
    await waitFor(() => expect(ctx.updateMemberRole).toHaveBeenCalledWith('t1', 'admin'));
    fireEvent.change(screen.getByLabelText('Search by name or email'), { target: { value: 'adam' } });
    expect(screen.getByText('Adam Admin')).toBeInTheDocument();
    expect(screen.queryByText('Tina Team')).not.toBeInTheDocument();
  });

  it('shows no change buttons to the SuperAdmin', () => {
    mockUser = { _id: 'sa', isSuperAdmin: true };
    mockRole = undefined;
    render(<MembersPage />);
    expect(screen.getByText(/as the SuperAdmin/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Invite member/i })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Role of Tina Team')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Remove Tina Team/ })).not.toBeInTheDocument();
  });
});
