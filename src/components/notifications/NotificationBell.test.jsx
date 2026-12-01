import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { NotificationBell } from './NotificationBell';

vi.mock('../../api/axios', () => ({ default: { get: vi.fn().mockResolvedValue({ data: { data: { notifications: [], unreadCount: 3 } } }), patch: vi.fn() } }));
vi.mock('../../context/SocketContext', () => ({ useSocket: () => ({ socket: null }) }));
vi.mock('../../context/WorkspaceContext', () => ({ useWorkspace: () => ({ currentWorkspace: { _id: 'w1' } }) }));

describe('notification bell', () => {
  it('opens a panel that stays inside a 360px screen (8px from each side) and keeps a limited height', async () => {
    render(<MemoryRouter><NotificationBell /></MemoryRouter>);
    expect(await screen.findByText('3')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Notifications' }));
    const panel = screen.getByText('Notifications', { selector: 'h3' }).closest('div[class*="fixed"]');
    expect(panel.className).toMatch(/\bleft-2\b/);
    expect(panel.className).toMatch(/\bright-2\b/);
    expect(panel.className).toMatch(/max-h-\[80vh\]/);
    expect(panel.className).toMatch(/sm:w-96/); // only from 640px up does it become a 384px popup
  });
});
