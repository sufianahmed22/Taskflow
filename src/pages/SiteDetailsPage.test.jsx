import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SiteDetailsPage from './SiteDetailsPage';
import api from '../api/axios';

vi.mock('../api/axios', () => ({ default: { get: vi.fn(), put: vi.fn() } }));

const profile = { name: 'Dev One', title: 'Builder', bio: 'Hi', skills: ['React', 'Node.js'], github: 'https://github.com/x', linkedin: '', portfolio: '', email: 'dev@example.com', availability: 'Open', location: 'Remote' };
const mount = () => render(<MemoryRouter><SiteDetailsPage /></MemoryRouter>);

beforeEach(() => {
  vi.clearAllMocks();
  api.get.mockResolvedValue({ data: { data: { profile } } });
});

describe('Website details page (Site Owner)', () => {
  it('loads the current details into the form', async () => {
    mount();
    await waitFor(() => expect(screen.getByLabelText(/^Developer name/)).toHaveValue('Dev One'));
    expect(screen.getByLabelText('Skills')).toHaveValue('React, Node.js');
    expect(api.get).toHaveBeenCalledWith('/developer/profile');
  });

  it('saves, sending skills as a list, and says it worked', async () => {
    api.put.mockResolvedValue({ data: { data: { profile: { ...profile, title: 'Lead Builder' } } } });
    mount();
    await waitFor(() => expect(screen.getByLabelText(/^Developer name/)).toHaveValue('Dev One'));
    fireEvent.change(screen.getByLabelText(/^Role or job title/), { target: { value: 'Lead Builder' } });
    fireEvent.change(screen.getByLabelText('Skills'), { target: { value: 'React, Vite ,  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(api.put).toHaveBeenCalled());
    const [url, body] = api.put.mock.calls[0];
    expect(url).toBe('/developer/profile');
    expect(body.title).toBe('Lead Builder');
    expect(body.skills).toEqual(['React', 'Vite']);
    expect(await screen.findByRole('status')).toHaveTextContent(/Saved/);
  });

  it('shows the server message when saving fails, without a pop-up', async () => {
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    api.put.mockRejectedValue({ response: { data: { message: 'The GitHub link must start with http:// or https://' } } });
    mount();
    await waitFor(() => expect(screen.getByLabelText(/^Developer name/)).toHaveValue('Dev One'));
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('GitHub link must start with http');
    expect(alertSpy).not.toHaveBeenCalled();
  });

  it('links to the public About page', async () => {
    mount();
    expect(screen.getByRole('link', { name: /About page/ })).toHaveAttribute('href', '/about');
  });
});
