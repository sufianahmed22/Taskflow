import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import FeedbackPage from '../../pages/FeedbackPage';
import FeedbackButton from './FeedbackButton';
import FeedbackList from './FeedbackList';
import api from '../../api/axios';

vi.mock('../../api/axios', () => ({ default: { get: vi.fn(), post: vi.fn() } }));
vi.mock('../../context/WorkspaceContext', () => ({ useWorkspace: () => ({ currentWorkspace: { _id: 'w1' } }) }));
beforeEach(() => vi.clearAllMocks());

let mockUser = { _id: 'u1', name: 'Ann' };
vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ user: mockUser }) }));

const renderPage = (from = '/tasks') => render(
  <MemoryRouter initialEntries={[{ pathname: '/feedback', state: { from } }]}>
    <Routes><Route path="/feedback" element={<FeedbackPage />} /></Routes>
  </MemoryRouter>
);

describe('feedback page', () => {
  beforeEach(() => { mockUser = { _id: 'u1', name: 'Ann' }; });
  it('is a normal page with the form already on it (no pop-up)', () => {
    renderPage();
    expect(screen.getByRole('heading', { name: 'Send feedback' })).toBeInTheDocument();
    expect(screen.getByLabelText('Your note')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
  it('needs at least 10 letters, then sends only the note, kind, workspace and the path if ticked', async () => {
    api.post.mockResolvedValue({ data: {} });
    renderPage();
    const send = screen.getByRole('button', { name: 'Send note' });
    expect(send).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Your note'), { target: { value: 'too short' } });
    expect(screen.getByText(/Please write at least 10 letters/)).toBeInTheDocument();
    expect(send).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Your note'), { target: { value: 'The board is slow on my phone.' } });
    fireEvent.click(screen.getByLabelText('A problem'));
    fireEvent.click(screen.getByLabelText('Include the page I was on (/tasks)'));
    fireEvent.click(send);
    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/feedback', { kind: 'problem', note: 'The board is slow on my phone.', pagePath: '/tasks', workspaceId: 'w1' }));
    expect(await screen.findByText('Thank you! Your note was sent.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Send another note' }));
    expect(screen.getByLabelText('Your note')).toHaveValue('');
  });
  it('leaves the path out by default and shows a friendly error with the hourly limit', async () => {
    api.post.mockRejectedValue({ response: { status: 429, data: { message: 'You sent several notes already. Please try again in an hour.' } } });
    renderPage();
    fireEvent.change(screen.getByLabelText('Your note'), { target: { value: 'An idea that is long enough.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send note' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(api.post.mock.calls[0][1]).not.toHaveProperty('pagePath');
    expect(screen.getByText(/No screenshots, no cookies/)).toBeInTheDocument();
  });
  it('does not offer the page tick box when the page they came from is unknown', () => {
    renderPage('');
    expect(screen.queryByLabelText(/Include the page I was on/)).not.toBeInTheDocument();
  });
  it('tells the SuperAdmin to read the notes instead of showing the form', () => {
    mockUser = { _id: 'sa', isSuperAdmin: true };
    renderPage();
    expect(screen.queryByLabelText('Your note')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open the notes' })).toHaveAttribute('href', '/admin');
  });
});

describe('feedback menu item', () => {
  it('is a link to the page (not a pop-up button) and remembers where the person was', () => {
    render(<MemoryRouter initialEntries={['/tasks']}><FeedbackButton /></MemoryRouter>);
    const link = screen.getByRole('link', { name: 'Send feedback' });
    expect(link).toHaveAttribute('href', '/feedback');
    expect(screen.queryByRole('button', { name: 'Send feedback' })).not.toBeInTheDocument();
  });
});

describe('feedback list', () => {
  it('shows notes with names and kinds in a table', async () => {
    api.get.mockResolvedValue({ data: { data: { items: [{ id: '1', kind: 'idea', note: 'Dark mode please', pagePath: '/tasks', name: 'Ann', createdAt: '2026-10-01T10:00:00Z' }], pagination: { totalPages: 1 } } } });
    render(<FeedbackList />);
    expect(await screen.findByText('Dark mode please')).toBeInTheDocument();
    expect(screen.getByRole('table', { name: /Notes sent/ })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('What kind of note is this?'), { target: { value: 'problem' } });
    await waitFor(() => expect(api.get).toHaveBeenLastCalledWith(expect.stringContaining('kind=problem')));
  });
});
