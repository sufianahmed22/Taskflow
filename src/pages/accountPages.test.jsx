import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import api from '../api/axios';
import ForgotPasswordPage from './ForgotPasswordPage';
import ResetPasswordPage from './ResetPasswordPage';
import VerifyEmailPage from './VerifyEmailPage';
import VerifyEmailBanner from '../components/layout/VerifyEmailBanner';
import { AUTH_TEXT } from '../content/labels';

vi.mock('../api/axios', () => ({ default: { get: vi.fn(), post: vi.fn(), patch: vi.fn() } }));
let mockUser = null;
vi.mock('../context/AuthContext', () => ({ useAuth: () => ({ user: mockUser, checkAuth: vi.fn() }) }));

const at = (path, element, route = path.split('?')[0]) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={route} element={element} />
        <Route path="/login" element={<div>LOGIN PAGE</div>} />
      </Routes>
    </MemoryRouter>
  );

beforeEach(() => {
  vi.clearAllMocks();
  mockUser = null;
});

describe('forgot password page', () => {
  it('links the error to the field and does not call the server for a bad address', () => {
    at('/forgot-password', <ForgotPasswordPage />);
    fireEvent.change(screen.getByLabelText(/Your email address/), { target: { value: 'nope' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send me the link' }));
    const input = screen.getByLabelText(/Your email address/);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText(AUTH_TEXT.emailInvalid)).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('shows the same calm message after sending', async () => {
    api.post.mockResolvedValue({ data: {} });
    at('/forgot-password', <ForgotPasswordPage />);
    fireEvent.change(screen.getByLabelText(/Your email address/), { target: { value: 'a@b.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send me the link' }));
    expect(await screen.findByText(AUTH_TEXT.forgotSent)).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledWith('/auth/forgot-password', { email: 'a@b.com' });
  });
});

describe('reset password page', () => {
  it('explains a missing link and offers a new one', () => {
    at('/reset-password', <ResetPasswordPage />);
    expect(screen.getByRole('alert')).toHaveTextContent(AUTH_TEXT.linkBad);
    expect(screen.getByRole('link', { name: 'Get a new link' })).toHaveAttribute('href', '/forgot-password');
  });

  it('checks the two passwords before sending', () => {
    at('/reset-password?token=abc', <ResetPasswordPage />);
    fireEvent.change(screen.getByLabelText(/^New password/), { target: { value: 'longenough1' } });
    fireEvent.change(screen.getByLabelText(/Type the new password again/), { target: { value: 'different12' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save new password' }));
    expect(screen.getByText(AUTH_TEXT.passwordMismatch)).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('sends the secret and goes to sign in on success', async () => {
    api.post.mockResolvedValue({ data: {} });
    at('/reset-password?token=abc', <ResetPasswordPage />);
    fireEvent.change(screen.getByLabelText(/^New password/), { target: { value: 'longenough1' } });
    fireEvent.change(screen.getByLabelText(/Type the new password again/), { target: { value: 'longenough1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save new password' }));
    expect(await screen.findByText('LOGIN PAGE')).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledWith('/auth/reset-password', { token: 'abc', password: 'longenough1' });
  });

  it('shows the server message and a way out when the link is old', async () => {
    api.post.mockRejectedValue({ response: { data: { message: 'This link is not valid or has expired. Please ask for a new one.' } } });
    at('/reset-password?token=abc', <ResetPasswordPage />);
    fireEvent.change(screen.getByLabelText(/^New password/), { target: { value: 'longenough1' } });
    fireEvent.change(screen.getByLabelText(/Type the new password again/), { target: { value: 'longenough1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save new password' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('not valid or has expired');
    expect(screen.getByRole('link', { name: 'Get a new link' })).toBeInTheDocument();
  });
});

describe('confirm email page and banner', () => {
  it('confirms once', async () => {
    api.post.mockResolvedValue({ data: {} });
    at('/verify-email?token=xyz', <VerifyEmailPage />);
    expect(await screen.findByText(AUTH_TEXT.verifyDone)).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledTimes(1);
  });

  it('says so when the link is bad', async () => {
    api.post.mockRejectedValue({ response: { data: { message: 'This link is not valid or has expired. Please ask for a new one.' } } });
    at('/verify-email?token=xyz', <VerifyEmailPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent('not valid');
  });

  it('banner is hidden for confirmed people, Google people and the SuperAdmin', () => {
    for (const u of [null, { emailVerified: true }, { isSuperAdmin: true, emailVerified: false }]) {
      mockUser = u;
      const { container, unmount } = render(<VerifyEmailBanner />);
      expect(container).toBeEmptyDOMElement();
      unmount();
    }
  });

  it('banner offers to send the email again and reports back', async () => {
    mockUser = { email: 'a@b.com', emailVerified: false };
    api.post.mockResolvedValue({ data: { message: 'We sent a new confirmation email. Please check your inbox.' } });
    render(<VerifyEmailBanner />);
    expect(screen.getByText(/a@b.com/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Send it again' }));
    await waitFor(() => expect(screen.getByText(/We sent a new confirmation email/)).toBeInTheDocument());
    expect(api.post).toHaveBeenCalledWith('/auth/resend-verification');
  });
});

describe('stop-emails page', () => {
  it('changes nothing until the button is pressed', async () => {
    const { default: UnsubscribePage } = await import('./UnsubscribePage');
    api.post.mockResolvedValue({ data: {} });
    const sig = 'a'.repeat(64);
    at(`/unsubscribe?u=${'1'.repeat(24)}&c=comments&sig=${sig}`, <UnsubscribePage />, '/unsubscribe');
    expect(api.post).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Stop these emails' }));
    expect(await screen.findByText(/You will not get "New comments" emails any more/)).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledWith('/email/unsubscribe', { u: '1'.repeat(24), c: 'comments', sig });
  });

  it('explains a broken link', async () => {
    const { default: UnsubscribePage } = await import('./UnsubscribePage');
    at('/unsubscribe?c=nonsense', <UnsubscribePage />, '/unsubscribe');
    expect(screen.getByRole('alert')).toHaveTextContent('This link does not work');
  });
});
