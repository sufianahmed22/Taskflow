import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import ReportsPage from './ReportsPage';
import api from '../api/axios';

vi.mock('../api/axios', () => ({ default: { get: vi.fn(), defaults: { baseURL: '/api' } } }));
vi.mock('../context/WorkspaceContext', () => ({ useWorkspace: () => ({ currentWorkspace: { _id: 'w1', role: 'owner' }, members: [] }) }));
vi.mock('recharts', () => {
  const Box = ({ children }) => <div>{children}</div>;
  return { ResponsiveContainer: Box, BarChart: Box, Bar: Box, XAxis: Box, YAxis: Box, Tooltip: Box, CartesianGrid: Box };
});

const report = (scope = 'workspace') => ({
  data: { data: {
    scope,
    range: { from: '2026-10-01', to: '2026-10-30', timeZone: 'UTC' },
    summary: { created: 5, completed: 3, open: 4, overdue: 1, inReview: 0, onTimeRate: null, averageDaysToFinish: 2.5, hoursWorked: 7.5 },
    byStatus: { todo: 2, done: 3 }, byPriority: { high: 1 },
    perDay: [{ date: '2026-10-02', created: 1, completed: 2 }],
    byProject: [{ projectId: 'p1', name: 'Alpha', open: 2, completed: 3, overdue: 1 }, { projectId: 'p2', name: 'Beta', open: 0, completed: 0, overdue: 0 }],
    people: [{ userId: 'u1', name: 'Sam', open: 1, completed: 2, overdue: 0, hoursWorked: 1.5 }],
    flags: { raised: 2, stillOpen: 1 },
  } },
});

vi.mock('../context/AuthContext', () => ({ useAuth: () => ({ user: { _id: 'u1' } }) }));
beforeEach(() => {
  vi.clearAllMocks();
  api.get.mockImplementation((url) => {
    if (url.includes('/workload')) return Promise.resolve({ data: { data: { limit: 10, people: [] } } });
    if (url.includes('/timesheets')) return Promise.resolve({ data: { data: { week: { start: '2026-10-26', end: '2026-11-01' }, rows: [], totalHours: 0, approval: null, submissions: [] } } });
    return Promise.resolve(report());
  });
});

describe('Reports page', () => {
  it('shows the numbers, says who it is for, and links to the downloads', async () => {
    render(<ReportsPage />);
    expect(await screen.findByText('Tasks finished')).toBeInTheDocument();
    expect(screen.getByText(/Showing the whole workspace/)).toBeInTheDocument();
    expect(screen.getAllByText('Not enough data').length).toBe(1); // on-time rate has no data yet
    expect(api.get).toHaveBeenCalledWith(expect.stringMatching(/^\/workspaces\/w1\/reports\?from=\d{4}-\d{2}-\d{2}&to=/));
    const link = screen.getByRole('link', { name: /People/ });
    expect(link.getAttribute('href')).toMatch(/\/workspaces\/w1\/reports\/export\.csv\?.*report=people/);
  });
  it('gives the same numbers as a table on request', async () => {
    render(<ReportsPage />);
    const toggle = await screen.findByRole('button', { name: 'Show the numbers as a table' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggle);
    expect(screen.getByRole('button', { name: 'Hide the table' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByRole('table').length).toBeGreaterThan(2);
  });
  it('labels the date fields and project list', async () => {
    render(<ReportsPage />);
    await screen.findByText('Tasks finished');
    expect(screen.getByLabelText('From')).toBeInTheDocument();
    expect(screen.getByLabelText('To')).toBeInTheDocument();
    expect(screen.getByLabelText('Project')).toBeInTheDocument();
  });
  it('shows a plain message when the report fails', async () => {
    api.get.mockRejectedValue({ response: { status: 400, data: { message: 'Please pick a period of at most one year.' } } });
    render(<ReportsPage />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });
  it('tells a member the report is about their own tasks', async () => {
    api.get.mockResolvedValue(report('me'));
    render(<ReportsPage />);
    await waitFor(() => expect(screen.getByText(/Showing your own tasks/)).toBeInTheDocument());
  });
});
