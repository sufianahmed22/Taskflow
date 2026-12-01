import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import CalendarCard from './CalendarCard';
import api from '../../api/axios';

vi.mock('../../api/axios', () => ({ default: { get: vi.fn(), post: vi.fn(), delete: vi.fn() } }));
const confirmMock = vi.fn();
vi.mock('../ui/ConfirmDialog', () => ({ useConfirm: () => confirmMock }));

beforeEach(() => {
  vi.clearAllMocks();
  api.get.mockResolvedValue({ data: { data: { enabled: false } } });
  api.post.mockResolvedValue({ data: { data: { enabled: true, url: 'https://x.test/api/calendar/abc.ics' } } });
  api.delete.mockResolvedValue({ data: { data: { enabled: false } } });
  confirmMock.mockResolvedValue(true);
});

describe('Calendar card', () => {
  it('turns the link on and shows it once with a warning', async () => {
    render(<CalendarCard />);
    fireEvent.click(await screen.findByRole('button', { name: 'Turn on and make my link' }));
    const input = await screen.findByLabelText('Your calendar link');
    expect(input).toHaveValue('https://x.test/api/calendar/abc.ics');
    expect(input).toHaveAttribute('readonly');
    expect(screen.getByText(/Anyone who has this link can see the names of your tasks/)).toBeInTheDocument();
  });
  it('asks before making a new link or turning it off', async () => {
    api.get.mockResolvedValue({ data: { data: { enabled: true } } });
    render(<CalendarCard />);
    confirmMock.mockResolvedValueOnce(false);
    fireEvent.click(await screen.findByRole('button', { name: 'Make a new link' }));
    await waitFor(() => expect(confirmMock).toHaveBeenCalled());
    expect(api.post).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Turn off' }));
    await waitFor(() => expect(api.delete).toHaveBeenCalledWith('/users/me/calendar'));
    expect(await screen.findByText('Calendar link turned off.')).toBeInTheDocument();
  });
  it('shows a friendly error', async () => {
    api.post.mockRejectedValue({ response: { status: 429, data: { message: 'Too many' } } });
    render(<CalendarCard />);
    fireEvent.click(await screen.findByRole('button', { name: 'Turn on and make my link' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });
  it('does not call the server for the read-only SuperAdmin', () => {
    render(<CalendarCard readOnly />);
    expect(screen.getByText(/no calendar link/)).toBeInTheDocument();
    expect(api.get).not.toHaveBeenCalled();
  });
});
