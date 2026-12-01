import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AuditLog from './AuditLog';
import GrowthTab from '../admin/GrowthTab';
import api from '../../api/axios';

vi.mock('../../api/axios', () => ({ default: { get: vi.fn(), defaults: { baseURL: '/api' } } }));
let role = 'owner';
vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ user: { _id: 'u1' } }) }));
vi.mock('../../context/WorkspaceContext', () => ({
  useWorkspace: () => ({ currentWorkspace: { _id: 'w1', role }, members: [{ user: { _id: 'u2', name: 'Ann' } }] }),
}));
vi.mock('recharts', () => ({ ResponsiveContainer: ({ children }) => <div>{children}</div>, BarChart: () => null, Bar: () => null, XAxis: () => null, YAxis: () => null, Tooltip: () => null, CartesianGrid: () => null }));

const page = (activities, totalPages = 1) => ({ data: { data: { activities, pagination: { page: 1, totalPages, total: activities.length } } } });
beforeEach(() => {
  vi.clearAllMocks(); role = 'owner';
  api.get.mockImplementation((url) => (url.includes('/projects') ? Promise.resolve({ data: { data: { projects: [{ _id: 'p1', name: 'Alpha' }] } } })
    : Promise.resolve(page([{ _id: 'a1', action: 'task_status_changed', createdAt: '2026-03-10T12:00:00Z', actorId: { name: 'Ann' }, projectId: { name: 'Alpha' }, taskId: { title: 'Fix it' } }]))));
});

describe('audit log', () => {
  it('shows a table with plain-word actions and a CSV link that follows the filters', async () => {
    render(<AuditLog />);
    expect(await screen.findByRole('table')).toBeInTheDocument();
    expect(screen.getAllByText('Moved a task').length).toBeGreaterThan(0);
    fireEvent.change(screen.getByLabelText('Person'), { target: { value: 'u2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Show' }));
    await waitFor(() => expect(api.get.mock.calls.some(([u]) => u.includes('userId=u2'))).toBe(true));
    expect(screen.getByRole('link', { name: /Download as CSV/ }).getAttribute('href')).toContain('userId=u2');
  });
  it('is closed to members and does not call the server', () => {
    role = 'member';
    render(<AuditLog />);
    expect(screen.getByRole('alert')).toHaveTextContent('Only an Owner or an Admin');
    expect(api.get).not.toHaveBeenCalled();
  });
  it('says so when nothing matches', async () => {
    api.get.mockImplementation((u) => Promise.resolve(u.includes('/projects') ? { data: { data: { projects: [] } } } : page([])));
    render(<AuditLog />);
    expect(await screen.findByText(/Nothing matches/)).toBeInTheDocument();
  });
});

describe('growth tab', () => {
  const growth = { data: { data: { definition: 'A workspace counts as active when a task is made.', activeWorkspaces: { last7Days: 2, last30Days: 5 },
    signupsPerDay: [{ date: '2026-04-01', count: 2 }], signupsPerWeek: [{ weekStart: '2026-03-30', count: 2 }],
    retention: [{ weekStart: '2026-03-30', signedUp: 2, week1: { percent: 50, people: 1 }, week4: { percent: null, people: null } }] } } };
  it('shows numbers, the definition and a text table for the chart', async () => {
    api.get.mockResolvedValue(growth);
    render(<GrowthTab />);
    expect(await screen.findByText(/counts as active/)).toBeInTheDocument();
    expect(screen.getByText('50% (1)')).toBeInTheDocument();
    expect(screen.getByText('Not yet')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Show the numbers as a table' }));
    expect(screen.getByRole('table', { name: 'Sign-ups per day' })).toBeInTheDocument();
  });
  it('shows a friendly error', async () => {
    api.get.mockRejectedValue({ response: { status: 500, data: {} } });
    render(<GrowthTab />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });
});
