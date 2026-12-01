import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import PointsHistory from './PointsHistory';
import PointRules from '../settings/PointRules';
import api from '../../api/axios';

vi.mock('../../api/axios', () => ({ default: { get: vi.fn(), patch: vi.fn() } }));
vi.mock('../../context/WorkspaceContext', () => ({ useWorkspace: () => ({ currentWorkspace: { _id: 'w1' } }) }));

const history = (entries, totalPages = 1) => ({ data: { data: { balance: 120, entries, pagination: { totalPages } } } });
beforeEach(() => vi.clearAllMocks());

describe('points history', () => {
  it('explains each change in plain words', async () => {
    api.get.mockResolvedValue(history([
      { id: '1', delta: 15, reason: 'task_approved', taskId: 't1', taskTitle: 'Fix login', createdAt: '2026-10-01T10:00:00Z' },
      { id: '2', delta: -10, reason: 'late_24h', taskId: 't2', taskTitle: null, createdAt: '2026-10-02T10:00:00Z' },
    ]));
    render(<PointsHistory />);
    expect(await screen.findByText(/Your task was approved: "Fix login"/)).toBeInTheDocument();
    expect(screen.getByText(/a task that was deleted/)).toBeInTheDocument();
    expect(screen.getByText('+15')).toBeInTheDocument();
    expect(screen.getByText('-10')).toBeInTheDocument();
    expect(screen.getByText('120')).toBeInTheDocument();
  });
  it('says so when there is nothing yet, and shows a friendly error', async () => {
    api.get.mockResolvedValue(history([]));
    const { unmount } = render(<PointsHistory />);
    expect(await screen.findByText(/No changes yet/)).toBeInTheDocument();
    unmount();
    api.get.mockRejectedValue({ response: { status: 500, data: {} } });
    render(<PointsHistory />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });
  it('loads older lines on request', async () => {
    api.get.mockResolvedValueOnce(history([{ id: '1', delta: 15, reason: 'task_approved', createdAt: '2026-10-01T10:00:00Z' }], 2))
      .mockResolvedValueOnce(history([{ id: '2', delta: 15, reason: 'task_approved', createdAt: '2026-09-01T10:00:00Z' }], 2));
    render(<PointsHistory />);
    fireEvent.click(await screen.findByRole('button', { name: 'Show older' }));
    await waitFor(() => expect(screen.getAllByText('+15')).toHaveLength(2));
  });
});

describe('point rules card', () => {
  const rulesReply = { data: { data: { rules: { reviewPoints: 15, penaltyPoints: 10, penaltyEnabled: true } } } };
  it('checks the numbers and links the message to the field', async () => {
    api.get.mockResolvedValue(rulesReply);
    render(<PointRules workspaceId="w1" />);
    const input = await screen.findByLabelText('Points for an approved task');
    fireEvent.change(input, { target: { value: '500' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save rules' }));
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(document.getElementById(input.getAttribute('aria-describedby'))).toHaveTextContent('whole number from 0 to 100');
    expect(api.patch).not.toHaveBeenCalled();
  });
  it('saves good numbers and shows a preview sentence', async () => {
    api.get.mockResolvedValue(rulesReply);
    api.patch.mockResolvedValue({ data: { data: { rules: { reviewPoints: 20, penaltyPoints: 10, penaltyEnabled: true } } } });
    render(<PointRules workspaceId="w1" />);
    const input = await screen.findByLabelText('Points for an approved task');
    fireEvent.change(input, { target: { value: '20' } });
    expect(screen.getByText(/Now: \+20 for each approved task/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Save rules' }));
    await waitFor(() => expect(api.patch).toHaveBeenCalledWith('/workspaces/w1/point-rules', { reviewPoints: 20, penaltyPoints: 10, penaltyEnabled: true }));
    expect(await screen.findByText('Rules saved.')).toBeInTheDocument();
  });
});
