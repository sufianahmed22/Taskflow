import React, { lazy } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LazyBoundary from './LazyBoundary';
import { isChunkLoadError, lazyPage } from '../../utils/lazyPage';

describe('isChunkLoadError', () => {
  it('recognises the messages browsers give for a missing site file', () => {
    expect(isChunkLoadError(new TypeError('Failed to fetch dynamically imported module: https://x/a.js'))).toBe(true);
    expect(isChunkLoadError(new Error('Importing a module script failed.'))).toBe(true);
    expect(isChunkLoadError(new Error('something else'))).toBe(false);
    expect(isChunkLoadError(null)).toBe(false);
  });
});

describe('LazyBoundary', () => {
  beforeEach(() => { sessionStorage.clear(); vi.spyOn(console, 'error').mockImplementation(() => {}); });

  it('shows a small loader and then the page', async () => {
    const Page = lazy(() => Promise.resolve({ default: () => <h1>Loaded page</h1> }));
    render(<MemoryRouter><LazyBoundary><Page /></LazyBoundary></MemoryRouter>);
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    expect(await screen.findByText('Loaded page')).toBeInTheDocument();
  });

  it('shows a plain "Reload the page" prompt when the file is gone and an automatic reload already happened', async () => {
    sessionStorage.setItem('taskflow_chunk_reload_at', String(Date.now()));
    const Gone = lazyPage(() => Promise.reject(new TypeError('Failed to fetch dynamically imported module: /a.js')));
    render(<MemoryRouter><LazyBoundary><Gone /></LazyBoundary></MemoryRouter>);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Reload the page' })).toBeInTheDocument());
    expect(screen.getByRole('alert')).toHaveTextContent('TaskFlow has been updated');
  });
});
