import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import WelcomeTourPrompt from './WelcomeTourPrompt';

const USER = { _id: 'u1', name: 'Ann' };
const WS = { currentWorkspace: { _id: 'w1', role: 'member' } };
const startTour = vi.fn();
let path = '/dashboard';
vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ user: USER }) }));
vi.mock('../../context/WorkspaceContext', () => ({ useWorkspace: () => WS }));
vi.mock('../../context/DemoContext', () => ({ useDemo: () => ({ active: false }) }));
vi.mock('./TourContext', () => ({ useTour: () => ({ startTour, active: false }) }));

const mount = () => render(<MemoryRouter initialEntries={[path]}><WelcomeTourPrompt /></MemoryRouter>);

describe('first-visit tour question', () => {
  beforeEach(() => { localStorage.clear(); startTour.mockClear(); path = '/dashboard'; });

  it('asks once on the dashboard and starts the look-only dashboard tour', () => {
    mount();
    fireEvent.click(screen.getByRole('button', { name: 'Take a quick tour' }));
    expect(startTour).toHaveBeenCalledTimes(1);
    expect(startTour.mock.calls[0][0]).toMatchObject({ kind: 'page', lock: true, pageId: 'dashboard' });
    expect(localStorage.getItem('taskflow_welcome_tour_v1:u1')).toBe('1');
  });

  it('is remembered after "Not now" and does not come back', () => {
    const first = mount();
    fireEvent.click(screen.getByRole('button', { name: 'Not now' }));
    expect(startTour).not.toHaveBeenCalled();
    first.unmount();
    mount();
    expect(screen.queryByRole('button', { name: 'Take a quick tour' })).toBeNull();
  });

  it('stays away from other pages', () => {
    path = '/tasks';
    mount();
    expect(screen.queryByRole('button', { name: 'Take a quick tour' })).toBeNull();
  });
});
