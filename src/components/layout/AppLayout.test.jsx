import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import AppLayout from './AppLayout';

vi.mock('../../api/axios', () => ({ default: { get: vi.fn().mockResolvedValue({ data: { data: { notifications: [], unreadCount: 0 } } }), post: vi.fn(), patch: vi.fn(), defaults: { baseURL: '/api' } } }));
vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ user: { _id: 'u1', name: 'Ann', email: 'a@x.com', accountType: 'owner' }, logout: vi.fn() }) }));
vi.mock('../../context/WorkspaceContext', () => ({
  useWorkspace: () => ({ workspaces: [{ _id: 'w1', name: 'WS', ownerId: 'u1', role: 'owner' }], currentWorkspace: { _id: 'w1', name: 'WS', role: 'owner' }, switchWorkspace: vi.fn(), createWorkspace: vi.fn(), members: [] }),
}));
vi.mock('../../context/ThemeContext', () => ({ useTheme: () => ({ theme: 'light', toggleTheme: vi.fn(), isDark: false }) }));
vi.mock('../../context/SocketContext', () => ({ useSocket: () => ({ socket: null }) }));
vi.mock('./GlobalSearchModal', () => ({ GlobalSearchModal: () => null }));
vi.mock('./VerifyEmailBanner', () => ({ default: () => null }));
vi.mock('../help/HelpPanel', () => ({ default: () => <button type="button">Help</button> }));
vi.mock('../feedback/FeedbackButton', () => ({ default: () => null }));

const setWidth = (matches) => {
  window.matchMedia = vi.fn().mockImplementation((query) => ({ matches, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
};
const renderLayout = () => render(
  <MemoryRouter initialEntries={['/dashboard']}>
    <Routes><Route element={<AppLayout />}><Route path="/dashboard" element={<p>page</p>} /></Route></Routes>
  </MemoryRouter>
);
afterEach(() => { delete window.matchMedia; });
beforeEach(() => vi.clearAllMocks());

describe('layout: one bell', () => {
  it('has exactly one bell (and one help button) on a wide screen', () => {
    setWidth(true);
    const { container } = renderLayout();
    expect(screen.getAllByRole('button', { name: 'Notifications' })).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: 'Help' })).toHaveLength(1);
    expect(container.querySelectorAll('[data-tour="bell"]')).toHaveLength(1);
  });
  it('has exactly one bell on a phone (360px wide)', () => {
    setWidth(false);
    const { container } = renderLayout();
    expect(screen.getAllByRole('button', { name: 'Notifications' })).toHaveLength(1);
    expect(container.querySelectorAll('[data-tour="bell"]')).toHaveLength(1);
  });
});

describe('layout: theme switch', () => {
  it('has a theme switch in the top bar', () => {
    setWidth(true);
    renderLayout();
    expect(screen.getAllByRole('button', { name: 'Switch to dark mode' }).length).toBeGreaterThanOrEqual(1);
  });
});
