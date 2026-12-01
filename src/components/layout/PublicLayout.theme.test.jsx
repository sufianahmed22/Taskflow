import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '../../context/ThemeContext';
import PublicLayout from './PublicLayout';

vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ user: null }) }));

describe('public pages have the theme switch', () => {
  it('shows the toggle in the header (desktop and mobile bars)', () => {
    render(
      <ThemeProvider>
        <MemoryRouter initialEntries={['/']}>
          <Routes><Route element={<PublicLayout />}><Route path="/" element={<p>home</p>} /></Route></Routes>
        </MemoryRouter>
      </ThemeProvider>
    );
    expect(screen.getAllByTestId('theme-toggle').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByRole('button', { name: 'Switch to dark mode' }).length).toBeGreaterThanOrEqual(1);
  });
});
