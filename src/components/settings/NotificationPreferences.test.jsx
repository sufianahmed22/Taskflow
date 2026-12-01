import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import NotificationPreferences from './NotificationPreferences';
import api from '../../api/axios';

vi.mock('../../api/axios', () => ({ default: { get: vi.fn(), patch: vi.fn() } }));

const defaults = { assignments: 'instant', reviews: 'instant', flags: 'instant', mentions: 'instant', comments: 'daily', other: 'daily' };
const reply = (preferences, emailAvailable = true) => ({ data: { data: { preferences, emailAvailable } } });

describe('NotificationPreferences', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue(reply(defaults));
  });

  it('shows every group with plain words and the saved choice', async () => {
    render(<NotificationPreferences />);
    const group = await screen.findByRole('radiogroup', { name: 'Tasks given to me' });
    expect(group).toBeInTheDocument();
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(18);
    const comments = screen.getByRole('radiogroup', { name: 'New comments' });
    expect(comments.querySelector('[aria-checked="true"]')).toHaveTextContent('Once a day');
  });

  it('saves a change and shows "Saved."', async () => {
    api.patch.mockResolvedValue(reply({ ...defaults, comments: 'off' }));
    render(<NotificationPreferences />);
    const comments = await screen.findByRole('radiogroup', { name: 'New comments' });
    fireEvent.click(comments.querySelectorAll('[role="radio"]')[2]);
    expect(api.patch).toHaveBeenCalledWith('/users/me/notification-preferences', { comments: 'off' });
    expect(await screen.findByText('Saved.')).toBeInTheDocument();
  });

  it('puts the old choice back and explains when saving fails', async () => {
    api.patch.mockRejectedValue(new Error('Something went wrong. Please try again.'));
    render(<NotificationPreferences />);
    const comments = await screen.findByRole('radiogroup', { name: 'New comments' });
    fireEvent.click(comments.querySelectorAll('[role="radio"]')[2]);
    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong');
    await waitFor(() => expect(comments.querySelector('[aria-checked="true"]')).toHaveTextContent('Once a day'));
  });

  it('is honest when email is not turned on', async () => {
    api.get.mockResolvedValue(reply(defaults, false));
    render(<NotificationPreferences />);
    expect(await screen.findByText(/Email is not turned on for this site yet/)).toBeInTheDocument();
  });

  it('shows a friendly message when loading fails', async () => {
    api.get.mockRejectedValue(new Error('We could not reach the server.'));
    render(<NotificationPreferences />);
    expect(await screen.findByRole('alert')).toHaveTextContent('We could not reach the server.');
  });
});
