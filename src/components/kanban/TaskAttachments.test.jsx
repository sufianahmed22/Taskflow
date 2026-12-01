import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import TaskAttachments, { checkChosenFiles, formatSize } from './TaskAttachments';
import api from '../../api/axios';

vi.mock('../../api/axios', () => ({ default: { get: vi.fn(), post: vi.fn(), delete: vi.fn(), defaults: { baseURL: '/api' } } }));
const confirmMock = vi.fn();
vi.mock('../ui/ConfirmDialog', () => ({ useConfirm: () => confirmMock }));

const file = (name, size = 10) => new File([new Uint8Array(size)], name);
const listReply = (attachments = [], uploadsAvailable = true) => ({ data: { data: { attachments, uploadsAvailable } } });
const item = { _id: 'a1', name: 'plan.pdf', mimeType: 'application/pdf', size: 2048, uploadedBy: { _id: 'u1', name: 'Sam' }, createdAt: '2026-10-01T10:00:00Z' };

beforeEach(() => {
  vi.clearAllMocks();
  api.get.mockResolvedValue(listReply([item]));
});

describe('file checks in the browser', () => {
  it('say what is wrong in plain words', () => {
    expect(checkChosenFiles([file('a.png'), file('b.pdf')])).toBe('');
    expect(checkChosenFiles(Array.from({ length: 6 }, (_, i) => file(`f${i}.txt`)))).toMatch(/up to 5 files/);
    expect(checkChosenFiles([file('big.pdf', 10 * 1024 * 1024 + 1)])).toBe('"big.pdf" is bigger than 10 MB.');
    expect(checkChosenFiles([file('run.exe')])).toBe('"run.exe" is a kind of file we do not accept.');
    expect(checkChosenFiles([file('empty.txt', 0)])).toBe('"empty.txt" is empty.');
    expect(checkChosenFiles([file('noending')])).toMatch(/kind of file we do not accept/);
  });
  it('shows sizes people understand', () => {
    expect(formatSize(500)).toBe('500 bytes');
    expect(formatSize(2048)).toBe('2 KB');
    expect(formatSize(5 * 1024 * 1024)).toBe('5.0 MB');
  });
});

describe('TaskAttachments', () => {
  it('lists files with a download link and tells the parent the count', async () => {
    const onCountChange = vi.fn();
    render(<TaskAttachments taskId="t1" currentUserId="u2" onCountChange={onCountChange} />);
    const link = await screen.findByRole('link', { name: 'plan.pdf' });
    expect(link).toHaveAttribute('href', '/api/tasks/t1/attachments/a1/download');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(onCountChange).toHaveBeenCalledWith(1);
  });

  it('only the owner of a file (or a manager) sees the remove button', async () => {
    const { unmount } = render(<TaskAttachments taskId="t1" currentUserId="u2" />);
    await screen.findByRole('link', { name: 'plan.pdf' });
    expect(screen.queryByRole('button', { name: 'Remove plan.pdf' })).toBeNull();
    unmount();
    render(<TaskAttachments taskId="t1" currentUserId="u1" />);
    expect(await screen.findByRole('button', { name: 'Remove plan.pdf' })).toBeInTheDocument();
  });

  it('removes a file after asking', async () => {
    confirmMock.mockResolvedValue(true);
    api.delete.mockResolvedValue({});
    render(<TaskAttachments taskId="t1" currentUserId="u1" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Remove plan.pdf' }));
    await waitFor(() => expect(api.delete).toHaveBeenCalledWith('/tasks/t1/attachments/a1'));
    expect(await screen.findByText('No files yet.')).toBeInTheDocument();
    expect(await screen.findByText('File removed.')).toBeInTheDocument();
  });

  it('keeps the file when the person says no', async () => {
    confirmMock.mockResolvedValue(false);
    render(<TaskAttachments taskId="t1" currentUserId="u1" />);
    fireEvent.click(await screen.findByRole('button', { name: 'Remove plan.pdf' }));
    await waitFor(() => expect(confirmMock).toHaveBeenCalled());
    expect(api.delete).not.toHaveBeenCalled();
  });

  it('sends chosen files, and refuses wrong ones without calling the server', async () => {
    api.post.mockResolvedValue({ data: { data: { attachments: [{ ...item, _id: 'a2', name: 'pic.png', mimeType: 'image/png' }] } } });
    render(<TaskAttachments taskId="t1" currentUserId="u1" />);
    await screen.findByRole('link', { name: 'plan.pdf' });
    const input = document.getElementById('file-input-t1');
    fireEvent.change(input, { target: { files: [file('run.exe')] } });
    expect(await screen.findByRole('alert')).toHaveTextContent('"run.exe" is a kind of file we do not accept.');
    expect(api.post).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { files: [file('pic.png')] } });
    expect(await screen.findByRole('link', { name: 'pic.png' })).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledTimes(1);
    expect(api.post.mock.calls[0][1]).toBeInstanceOf(FormData);
    expect(await screen.findByText('Added.')).toBeInTheDocument();
  });

  it('shows the server words for a refused file', async () => {
    api.post.mockRejectedValue({ response: { data: { message: '"x.png" does not look like the kind of file its name says.' } } });
    render(<TaskAttachments taskId="t1" currentUserId="u1" />);
    await screen.findByRole('link', { name: 'plan.pdf' });
    fireEvent.change(document.getElementById('file-input-t1'), { target: { files: [file('x.png')] } });
    expect(await screen.findByRole('alert')).toHaveTextContent('does not look like the kind of file');
  });

  it('explains when uploads are not set up, and when the SuperAdmin only looks', async () => {
    api.get.mockResolvedValue(listReply([], false));
    const { unmount } = render(<TaskAttachments taskId="t1" currentUserId="u1" />);
    expect(await screen.findByText(/not turned on for this site yet/)).toBeInTheDocument();
    expect(document.getElementById('file-input-t1')).toBeNull();
    unmount();
    api.get.mockResolvedValue(listReply([item]));
    render(<TaskAttachments taskId="t1" currentUserId="u1" readOnly />);
    await screen.findByRole('link', { name: 'plan.pdf' });
    expect(screen.getByText(/only looking/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Remove/ })).toBeNull();
  });
});
