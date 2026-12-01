import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import TwoFactorCard from './TwoFactorCard';
import DevicesCard from './DevicesCard';
import TwoStepLogin from '../common/TwoStepLogin';
import api from '../../api/axios';

vi.mock('../../api/axios', () => ({ default: { get: vi.fn(), post: vi.fn(), delete: vi.fn() } }));
const confirmMock = vi.fn();
vi.mock('../ui/ConfirmDialog', () => ({ useConfirm: () => confirmMock }));
vi.mock('../common/SEO', () => ({ default: () => null }));

const ok = (data) => ({ data: { data } });
beforeEach(() => { vi.clearAllMocks(); confirmMock.mockResolvedValue(true); });

describe('Two-step sign-in card', () => {
  it('walks through set-up: picture, key, code, then recovery codes', async () => {
    api.get.mockResolvedValue(ok({ enabled: false, recoveryCodesLeft: 0, available: true }));
    api.post.mockImplementation(async (url) => {
      if (url === '/auth/2fa/setup') return ok({ secret: 'ABCDEFGH', otpauthUrl: 'otpauth://totp/x?secret=ABCDEFGH' });
      if (url === '/auth/2fa/enable') return ok({ recoveryCodes: ['aaaaa-bbbbb', 'ccccc-ddddd'] });
      return ok({});
    });
    render(<TwoFactorCard />);
    fireEvent.click(await screen.findByRole('button', { name: 'Turn on' }));
    expect(await screen.findByRole('img', { name: /Picture to scan/ })).toBeInTheDocument();
    expect(screen.getByText('ABCDEFGH')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('6-digit code'), { target: { value: '123456' } });
    api.get.mockResolvedValue(ok({ enabled: true, recoveryCodesLeft: 2, available: true }));
    fireEvent.click(screen.getByRole('button', { name: 'Turn on two-step sign-in' }));
    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/auth/2fa/enable', { code: '123456' }));
    expect(await screen.findByText('aaaaa-bbbbb')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'I saved my codes' }));
    expect(await screen.findByText('Two-step sign-in is on.')).toBeInTheDocument();
  });

  it('shows a plain message and a linked error for a wrong code', async () => {
    api.get.mockResolvedValue(ok({ enabled: false, recoveryCodesLeft: 0, available: true }));
    api.post.mockResolvedValueOnce(ok({ secret: 'ABCDEFGH', otpauthUrl: 'otpauth://totp/x?secret=ABCDEFGH' }));
    render(<TwoFactorCard />);
    fireEvent.click(await screen.findByRole('button', { name: 'Turn on' }));
    await screen.findByLabelText('6-digit code');
    api.post.mockRejectedValueOnce({ response: { status: 400, data: { message: 'That code is not right. Check the code in your app and try again.' } } });
    fireEvent.click(screen.getByRole('button', { name: 'Turn on two-step sign-in' }));
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('That code is not right');
    expect(screen.getByLabelText('6-digit code')).toHaveAttribute('aria-describedby', alert.id);
  });

  it('turns it off with a password and a code', async () => {
    api.get.mockResolvedValue(ok({ enabled: true, recoveryCodesLeft: 8, available: true }));
    api.post.mockResolvedValue(ok({ enabled: false }));
    render(<TwoFactorCard />);
    expect(await screen.findByText('You have 8 recovery codes left.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Turn off two-step sign-in' }));
    fireEvent.change(screen.getByLabelText('Your password'), { target: { value: 'Password123!' } });
    fireEvent.change(screen.getByLabelText('Code from your app, or a recovery code'), { target: { value: '654321' } });
    api.get.mockResolvedValue(ok({ enabled: false, recoveryCodesLeft: 0, available: true }));
    fireEvent.click(screen.getByRole('button', { name: 'Turn off' }));
    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/auth/2fa/disable', { code: '654321', password: 'Password123!' }));
    await waitFor(() => expect(screen.getAllByText('Two-step sign-in is off.').length).toBeGreaterThan(0));
  });

  it('says so when the site has no key', async () => {
    api.get.mockResolvedValue(ok({ enabled: false, recoveryCodesLeft: 0, available: false }));
    render(<TwoFactorCard />);
    expect(await screen.findByText(/not turned on for this site yet/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Turn on' })).not.toBeInTheDocument();
  });
});

describe('Devices card', () => {
  const list = [
    { id: 'a', deviceLabel: 'Chrome on Windows', ipHint: '10.1.x.x', lastSeenAt: '2026-10-01T10:00:00Z', current: true },
    { id: 'b', deviceLabel: 'Safari on iPhone or iPad', ipHint: '', lastSeenAt: '2026-10-02T10:00:00Z', current: false },
  ];
  it('marks this device and signs another one out after asking', async () => {
    api.get.mockResolvedValue(ok({ sessions: list }));
    api.delete.mockResolvedValue(ok({ wasCurrent: false }));
    render(<DevicesCard />);
    expect(await screen.findByText('(This device)')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Sign out: Chrome/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Sign out: Safari on iPhone or iPad' }));
    await waitFor(() => expect(api.delete).toHaveBeenCalledWith('/auth/sessions/b'));
    expect(await screen.findByText('Signed out.')).toBeInTheDocument();
  });
  it('does nothing when the person says no', async () => {
    api.get.mockResolvedValue(ok({ sessions: list }));
    confirmMock.mockResolvedValue(false);
    render(<DevicesCard />);
    fireEvent.click(await screen.findByRole('button', { name: 'Sign out all other devices' }));
    await waitFor(() => expect(confirmMock).toHaveBeenCalled());
    expect(api.post).not.toHaveBeenCalled();
  });
  it('signs out all the others and says how many', async () => {
    api.get.mockResolvedValue(ok({ sessions: list }));
    api.post.mockResolvedValue(ok({ count: 1 }));
    render(<DevicesCard />);
    fireEvent.click(await screen.findByRole('button', { name: 'Sign out all other devices' }));
    expect(await screen.findByText('Signed out 1 other device.')).toBeInTheDocument();
  });
});

describe('Second step of a login', () => {
  it('sends the ticket and code, then finishes', async () => {
    const verify = vi.fn().mockResolvedValue({ success: true, user: { name: 'A' } });
    const onDone = vi.fn();
    render(<TwoStepLogin ticket="T" verify={verify} onDone={onDone} onCancel={() => {}} />);
    fireEvent.change(screen.getByLabelText('6-digit code'), { target: { value: '123456' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    await waitFor(() => expect(verify).toHaveBeenCalledWith('T', '123456'));
    expect(onDone).toHaveBeenCalled();
  });
  it('shows a wrong-code message, and can switch to a recovery code', async () => {
    const verify = vi.fn().mockResolvedValue({ success: false, message: 'That code is not right. You can try 4 more times.', status: 401 });
    render(<TwoStepLogin ticket="T" verify={verify} onDone={() => {}} onCancel={() => {}} />);
    fireEvent.change(screen.getByLabelText('6-digit code'), { target: { value: '000000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('4 more times');
    fireEvent.click(screen.getByRole('button', { name: 'I lost my phone: use a recovery code' }));
    expect(screen.getByLabelText('Recovery code')).toBeInTheDocument();
  });
  it('asks to start again when the step has expired or is locked', async () => {
    const onCancel = vi.fn();
    const verify = vi.fn().mockResolvedValue({ success: false, message: 'Too many wrong codes. Please log in again.', status: 429 });
    render(<TwoStepLogin ticket="T" verify={verify} onDone={() => {}} onCancel={onCancel} />);
    fireEvent.change(screen.getByLabelText('6-digit code'), { target: { value: '000000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    await screen.findByRole('alert');
    await waitFor(() => expect(screen.queryByLabelText('6-digit code')).not.toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Start again' }));
    expect(onCancel).toHaveBeenCalled();
  });
  it('asks for a code if the box is empty', () => {
    const verify = vi.fn();
    render(<TwoStepLogin ticket="T" verify={verify} onDone={() => {}} onCancel={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(verify).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('Please type the 6-digit code.');
  });
});
