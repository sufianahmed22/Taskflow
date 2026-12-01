import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Workload from './Workload';
import Timesheet from './Timesheet';
import ProjectCharts from './ProjectCharts';
import WeeklySummaryCard from '../settings/WeeklySummaryCard';
import api from '../../api/axios';

vi.mock('../../api/axios', () => ({ default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), defaults: { baseURL: '/api' } } }));
vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ user: { _id: 'me' } }) }));
vi.mock('recharts', () => {
  const Box = ({ children }) => <div>{children}</div>;
  return { ResponsiveContainer: Box, LineChart: Box, Line: Box, BarChart: Box, Bar: Box, XAxis: Box, YAxis: Box, Tooltip: Box, CartesianGrid: Box };
});
beforeEach(() => vi.clearAllMocks());

describe('workload', () => {
  const data = { data: { data: { limit: 5, people: [
    { userId: 'a', name: 'Ann', open: 7, overdue: 2, dueThisWeek: 1, status: 'over', statusText: 'Over the limit: 7 open tasks, the limit is 5.' },
    { userId: 'b', name: 'Ben', open: 1, overdue: 0, dueThisWeek: 0, status: 'ok', statusText: '1 of 5 open tasks.' },
  ] } } };
  it('writes the state in words and lets the Owner save a new limit', async () => {
    api.get.mockResolvedValue(data);
    api.patch.mockResolvedValue({ data: {} });
    render(<Workload workspaceId="w1" isOwner />);
    expect(await screen.findByText('Over the limit')).toBeInTheDocument();
    expect(screen.getByText('Fine')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Limit of open tasks per person'), { target: { value: '0' } });
    expect(screen.getByRole('button', { name: 'Save limit' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Limit of open tasks per person'), { target: { value: '8' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save limit' }));
    await waitFor(() => expect(api.patch).toHaveBeenCalledWith('/workspaces/w1/workload-limit', { limit: 8 }));
  });
  it('hides the limit form from everybody else', async () => {
    api.get.mockResolvedValue(data);
    render(<Workload workspaceId="w1" />);
    await screen.findByText('Ann');
    expect(screen.queryByLabelText('Limit of open tasks per person')).toBeNull();
  });
});

describe('timesheet', () => {
  const sheet = (approval = null, hours = 2.5) => ({ data: { data: { person: { id: 'me', name: 'Me' }, week: { start: '2026-10-26', end: '2026-11-01' }, rows: hours ? [{ date: '2026-10-27', taskId: 't', title: 'Write', project: 'Alpha', hours }] : [], totalHours: hours, approval, locked: approval?.status === 'approved' } } });
  it('sends a week in, and shows the status in words', async () => {
    api.get.mockResolvedValue(sheet());
    api.post.mockResolvedValue({ data: {} });
    render(<Timesheet workspaceId="w1" />);
    expect(await screen.findByText('Total: 2.5 hours')).toBeInTheDocument();
    expect(screen.getByText('Not sent in yet.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Send in this week' }));
    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/workspaces/w1/timesheets/submit', expect.objectContaining({ week: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/) })));
  });
  it('offers no send button for an approved week, and shows the note of a sent-back one', async () => {
    api.get.mockResolvedValue(sheet({ status: 'approved' }));
    const { unmount } = render(<Timesheet workspaceId="w1" />);
    expect(await screen.findByText(/Approved\. This week is locked\./)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Send in/ })).toBeNull();
    unmount();
    api.get.mockResolvedValue(sheet({ status: 'rejected', note: 'Missing Friday' }));
    render(<Timesheet workspaceId="w1" />);
    expect(await screen.findByText(/Note: Missing Friday/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send in again' })).toBeInTheDocument();
  });
  it('lets an approver send back only with a note', async () => {
    api.get.mockImplementation((u) => Promise.resolve(u.includes('submissions') ? { data: { data: { submissions: [{ id: 's1', name: 'Ann', weekStart: '2026-10-19', hours: 4 }] } } } : sheet()));
    api.post.mockResolvedValue({ data: {} });
    render(<Timesheet workspaceId="w1" canApprove members={[]} />);
    const back = await screen.findByRole('button', { name: 'Send back' });
    expect(back).toBeDisabled();
    fireEvent.change(screen.getByLabelText(/Note for the person/), { target: { value: 'Fix Monday' } });
    fireEvent.click(back);
    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/workspaces/w1/timesheets/s1/reject', { note: 'Fix Monday' }));
  });
});

describe('project charts', () => {
  it('asks to pick a project, and gives the same numbers as a table', async () => {
    const { rerender } = render(<ProjectCharts from="2026-10-01" to="2026-10-03" />);
    expect(screen.getByText(/Pick one project above/)).toBeInTheDocument();
    api.get.mockImplementation((u) => Promise.resolve(u.includes('burndown')
      ? { data: { data: { project: { name: 'Alpha' }, days: [{ date: '2026-10-01', total: 3, done: 1, remaining: 2, ideal: 2 }] } } }
      : { data: { data: { weeks: [{ weekStart: '2026-10-26', completed: 4 }], average: 4 } } }));
    rerender(<ProjectCharts projectId="p1" from="2026-10-01" to="2026-10-03" />);
    expect(await screen.findByText('Average: 4 tasks a week.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Show the numbers as a table' }));
    expect(screen.getByRole('table', { name: /Burndown/ })).toBeInTheDocument();
    expect(screen.getByRole('table', { name: /Velocity/ })).toBeInTheDocument();
  });
});

describe('weekly summary card', () => {
  it('is hidden for people who own no workspace and saves the choice for Owners', async () => {
    api.get.mockResolvedValue({ data: { data: { enabled: true, ownsWorkspace: false, emailAvailable: true } } });
    const { container, unmount } = render(<WeeklySummaryCard />);
    await waitFor(() => expect(api.get).toHaveBeenCalled());
    await waitFor(() => expect(container).toBeEmptyDOMElement());
    unmount();
    api.get.mockResolvedValue({ data: { data: { enabled: true, ownsWorkspace: true, emailAvailable: true } } });
    api.patch.mockResolvedValue({ data: {} });
    render(<WeeklySummaryCard />);
    fireEvent.click(await screen.findByLabelText('Send me the weekly summary'));
    await waitFor(() => expect(api.patch).toHaveBeenCalledWith('/users/me/weekly-summary', { enabled: false }));
  });
});
