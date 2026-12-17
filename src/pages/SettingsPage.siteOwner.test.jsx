import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SettingsPage from './SettingsPage';

vi.mock('../context/AuthContext', () => ({ useAuth: () => ({ user: { _id: 's1', name: 'Web Owner', isSiteOwner: true } }) }));
vi.mock('../context/WorkspaceContext', () => ({
  useWorkspace: () => ({ currentWorkspace: null, workspaces: [], updateWorkspace: vi.fn(), deleteWorkspace: vi.fn(), members: [] }),
}));
vi.mock('../components/settings/DisplayPreferences', () => ({ default: () => <section>display card</section> }));
vi.mock('../components/settings/TwoFactorCard', () => ({ default: () => <section>two-step card</section> }));
vi.mock('../components/settings/DevicesCard', () => ({ default: () => <section>devices card</section> }));

describe('Settings for the Site Owner (no workspace)', () => {
  it('shows only the personal cards, not "No active workspace selected"', () => {
    render(<MemoryRouter><SettingsPage /></MemoryRouter>);
    expect(screen.getByTestId('site-owner-settings')).toBeInTheDocument();
    expect(screen.getByText('display card')).toBeInTheDocument();
    expect(screen.getByText('two-step card')).toBeInTheDocument();
    expect(screen.getByText('devices card')).toBeInTheDocument();
    expect(screen.queryByText(/No active workspace/)).not.toBeInTheDocument();
  });
});
