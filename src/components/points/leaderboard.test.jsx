import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import Leaderboard from './Leaderboard';
import BadgeShelf from './BadgeShelf';
import api from '../../api/axios';

vi.mock('../../api/axios', () => ({ default: { get: vi.fn(), patch: vi.fn() } }));

const board = (over = {}) => ({ data: { data: { period: 'week', entries: [
  { userId: 'a', name: 'Ann', rank: 1, points: 30, isMe: false },
  { userId: 'b', name: 'Ben', rank: 2, points: 20, isMe: true },
], canSeeAll: true, me: { points: 20, rank: 2, optedOut: false, canHide: true, streakDays: 3 }, ...over } } });
beforeEach(() => { vi.clearAllMocks(); api.get.mockResolvedValue(board()); });

describe('Leaderboard', () => {
  it('shows a table with places, marks me, and says my place and streak', async () => {
    render(<Leaderboard workspaceId="w1" />);
    expect(await screen.findByRole('table')).toBeInTheDocument();
    expect(screen.getByText(/Ben \(you\)/)).toBeInTheDocument();
    expect(screen.getByText('You are in place 2 with 20 points.')).toBeInTheDocument();
    expect(screen.getByText(/Your streak: 3 days/)).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith('/workspaces/w1/leaderboard?period=week');
  });
  it('changes the period with a labelled choice', async () => {
    render(<Leaderboard workspaceId="w1" />);
    await screen.findByRole('table');
    fireEvent.click(screen.getByLabelText('All time'));
    await waitFor(() => expect(api.get).toHaveBeenLastCalledWith('/workspaces/w1/leaderboard?period=all'));
  });
  it('lets me hide myself and explains it', async () => {
    api.patch.mockResolvedValue({ data: { data: { optOut: true } } });
    render(<Leaderboard workspaceId="w1" />);
    const box = await screen.findByLabelText(/Hide me from the leaderboard/);
    fireEvent.click(box);
    await waitFor(() => expect(api.patch).toHaveBeenCalledWith('/users/me/leaderboard', { optOut: true }));
  });
  it('says so when it is empty, and when I am hidden', async () => {
    api.get.mockResolvedValue(board({ entries: [], me: { points: 5, rank: null, optedOut: true, canHide: true, streakDays: 0 } }));
    render(<Leaderboard workspaceId="w1" />);
    expect(await screen.findByText('Nobody has points in this time yet.')).toBeInTheDocument();
    expect(screen.getByText(/You are hidden from the leaderboard/)).toBeInTheDocument();
    expect(screen.getByText('You have 5 points here.')).toBeInTheDocument();
  });
  it('shows team members and supervisors only their own points, with no list and no hide switch', async () => {
    api.get.mockResolvedValue(board({ canSeeAll: false, entries: [], me: { points: 12, rank: null, optedOut: false, canHide: false, streakDays: 1 } }));
    render(<Leaderboard workspaceId="w1" />);
    expect(await screen.findByText('You have 12 points here.')).toBeInTheDocument();
    expect(screen.getByText(/only for the workspace Owner and Admins/)).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Hide me from the leaderboard/)).not.toBeInTheDocument();
    expect(screen.queryByText('Nobody has points in this time yet.')).not.toBeInTheDocument();
  });
  it('shows a friendly error', async () => {
    api.get.mockRejectedValue({ response: { status: 500, data: {} } });
    render(<Leaderboard workspaceId="w1" />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });
});

describe('Badge shelf', () => {
  it('shows earned and not-yet badges in words', async () => {
    api.get.mockResolvedValue({ data: { data: { progress: { approved: 2, inARow: 2, streakDays: 1 }, badges: [
      { code: 'first_approved', name: 'First approved task', how: 'Get your first task approved.', earnedAt: '2026-10-01T10:00:00Z' },
      { code: 'ten_approved', name: '10 approved tasks', how: 'Get 10 tasks approved.', earnedAt: null },
    ] } } });
    render(<BadgeShelf workspaceId="w1" />);
    expect(await screen.findByText(/First approved task/)).toBeInTheDocument();
    expect(screen.getByText(/Earned/)).toBeInTheDocument();
    expect(screen.getByText(/Not yet/)).toBeInTheDocument();
    expect(screen.getByText('2 approved tasks so far. 2 approved in a row now.')).toBeInTheDocument();
  });
});
