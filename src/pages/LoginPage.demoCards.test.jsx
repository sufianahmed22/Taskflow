import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LoginPage from './LoginPage';

vi.mock('@react-oauth/google', () => ({ GoogleLogin: () => null, GoogleOAuthProvider: ({ children }) => children }));
vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ login: vi.fn(), loginWithGoogle: vi.fn(), verifyTwoFactor: vi.fn(), user: null }),
}));

const mount = () => render(<MemoryRouter initialEntries={['/login']}><LoginPage /></MemoryRouter>);

beforeEach(() => vi.unstubAllEnvs());
afterEach(() => vi.unstubAllEnvs());

describe('login page: quick-fill cards', () => {
  it('shows the Owner, Supervisor and Member cards when switched on, and no Super Admin or Site Owner card', () => {
    vi.stubEnv('VITE_SHOW_DEMO_ACCOUNTS', 'true');
    mount();
    expect(screen.getByText('Pre-Seeded Demo Accounts')).toBeInTheDocument();
    for (const role of ['Workspace Owner', 'Project Supervisor', 'Team Member']) {
      expect(screen.getByText(role)).toBeInTheDocument();
    }
    expect(screen.queryByText('Super Admin')).not.toBeInTheDocument();
    expect(screen.queryByText('Site Owner')).not.toBeInTheDocument();
  });

  it('shows none of them when switched off', () => {
    vi.stubEnv('VITE_SHOW_DEMO_ACCOUNTS', 'false');
    mount();
    expect(screen.queryByText('Pre-Seeded Demo Accounts')).not.toBeInTheDocument();
    expect(screen.queryByText('Workspace Owner')).not.toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
  });

  it('a card fills the email and password', () => {
    vi.stubEnv('VITE_SHOW_DEMO_ACCOUNTS', 'true');
    mount();
    fireEvent.click(screen.getByText('Workspace Owner').closest('button'));
    expect(screen.getByLabelText(/email/i)).toHaveValue('owner@taskflow.dev');
    expect(screen.getByLabelText(/^password/i)).toHaveValue('Password123!');
  });
});
