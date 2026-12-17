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
  it('shows the SuperAdmin and Site Owner cards (and the others) when switched on', () => {
    vi.stubEnv('VITE_SHOW_DEMO_ACCOUNTS', 'true');
    mount();
    expect(screen.getByText('Pre-Seeded Demo Accounts')).toBeInTheDocument();
    for (const role of ['Super Admin', 'Site Owner', 'Workspace Owner', 'Project Supervisor', 'Team Member']) {
      expect(screen.getByText(role)).toBeInTheDocument();
    }
  });

  it('shows none of them when switched off', () => {
    vi.stubEnv('VITE_SHOW_DEMO_ACCOUNTS', 'false');
    mount();
    expect(screen.queryByText('Pre-Seeded Demo Accounts')).not.toBeInTheDocument();
    expect(screen.queryByText('Super Admin')).not.toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
  });

  it('the SuperAdmin card fills the email and password', () => {
    vi.stubEnv('VITE_SHOW_DEMO_ACCOUNTS', 'true');
    mount();
    fireEvent.click(screen.getByText('Super Admin').closest('button'));
    expect(screen.getByLabelText(/email/i)).toHaveValue('superadmin@taskflow.dev');
    expect(screen.getByLabelText(/^password/i)).toHaveValue('Password123!');
  });

  it('the Site Owner card fills only the email, never a password', () => {
    vi.stubEnv('VITE_SHOW_DEMO_ACCOUNTS', 'true');
    vi.stubEnv('VITE_SITE_OWNER_EMAIL', 'web.owner@example.com');
    mount();
    fireEvent.click(screen.getByText('Site Owner').closest('button'));
    expect(screen.getByLabelText(/email/i)).toHaveValue('web.owner@example.com');
    expect(screen.getByLabelText(/^password/i)).toHaveValue('');
  });

  it('the Site Owner card still works without an email setting (the person types it)', () => {
    vi.stubEnv('VITE_SHOW_DEMO_ACCOUNTS', 'true');
    vi.stubEnv('VITE_SITE_OWNER_EMAIL', '');
    mount();
    fireEvent.click(screen.getByText('Site Owner').closest('button'));
    expect(screen.getByLabelText(/email/i)).toHaveValue('');
    expect(screen.getByLabelText(/^password/i)).toHaveValue('');
  });
});
