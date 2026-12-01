import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '../../context/ThemeContext';
import DisplayPreferences from './DisplayPreferences';

beforeEach(() => { localStorage.clear(); document.documentElement.className = ''; });

describe('Settings: colour theme choice', () => {
  it('shows Light selected by default and switches to Dark', () => {
    render(<ThemeProvider><DisplayPreferences /></ThemeProvider>);
    const group = screen.getByRole('radiogroup', { name: 'Colour theme' });
    const light = screen.getByRole('radio', { name: 'Light' });
    const dark = screen.getByRole('radio', { name: 'Dark' });
    expect(group).toBeInTheDocument();
    expect(light).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(dark);
    expect(dark).toHaveAttribute('aria-checked', 'true');
    expect(light).toHaveAttribute('aria-checked', 'false');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('taskflow_theme')).toBe('dark');
  });
});
