import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route, Outlet } from 'react-router-dom';
import FrameSwitch from './FrameSwitch';
import { ThemeProvider } from '../../context/ThemeContext';

let currentUser = { _id: 's1', name: 'Web Owner', email: 'web@example.com', isSiteOwner: true };
vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ user: currentUser, logout: vi.fn() }) }));
vi.mock('./AppLayout', () => ({ default: () => <div data-testid="app-layout"><Outlet /></div> }));

const mountAt = (path) =>
  render(
    <ThemeProvider><MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<FrameSwitch />}>
          <Route path="/dashboard" element={<p>dashboard page</p>} />
          <Route path="/projects" element={<p>projects page</p>} />
          <Route path="/settings" element={<p>settings page</p>} />
          <Route path="/site" element={<p>site page</p>} />
        </Route>
      </Routes>
    </MemoryRouter></ThemeProvider>
  );

describe('the Site Owner gets a small frame and only two pages', () => {
  it('is sent from the dashboard to /site and sees the website menu, not the workspace app', async () => {
    currentUser = { _id: 's1', name: 'Web Owner', email: 'web@example.com', isSiteOwner: true };
    mountAt('/dashboard');
    expect(await screen.findByText('site page')).toBeInTheDocument();
    expect(screen.queryByTestId('app-layout')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Website details/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign out/ })).toBeInTheDocument();
  });

  it('is sent away from other workspace pages', async () => {
    mountAt('/projects');
    expect(await screen.findByText('site page')).toBeInTheDocument();
  });

  it('may open Settings', async () => {
    mountAt('/settings');
    expect(await screen.findByText('settings page')).toBeInTheDocument();
  });

  it('has the theme switch and a labelled menu', () => {
    mountAt('/site');
    expect(screen.getByRole('navigation', { name: 'Website owner menu' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Switch to dark mode' })).toBeInTheDocument();
  });
});

describe('everyone else', () => {
  it('gets the normal app, and /site is not for them', async () => {
    currentUser = { _id: 'u1', name: 'Ann', email: 'ann@example.com' };
    mountAt('/site');
    expect(await screen.findByText('dashboard page')).toBeInTheDocument();
    expect(await screen.findByTestId('app-layout')).toBeInTheDocument();
  });
});
