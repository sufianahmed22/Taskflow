import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { ThemeProvider, useTheme, THEME_KEY } from './ThemeContext';

const Probe = () => {
  const { theme, isDark, toggleTheme } = useTheme();
  return <button onClick={toggleTheme}>{theme}:{String(isDark)}</button>;
};
const mount = () => render(<ThemeProvider><Probe /></ThemeProvider>);
const setDevicePrefersDark = (dark) => {
  window.matchMedia = vi.fn().mockImplementation((q) => ({ matches: dark && /dark/.test(q), media: q, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
};

beforeEach(() => { localStorage.clear(); document.documentElement.className = ''; document.documentElement.style.colorScheme = ''; });
afterEach(() => { delete window.matchMedia; vi.restoreAllMocks(); });

describe('theme: light by default', () => {
  it('a new visitor gets light even when the device is set to dark', () => {
    setDevicePrefersDark(true);
    mount();
    expect(screen.getByRole('button')).toHaveTextContent('light:false');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('a saved "dark" gives dark; the toggle switches to light and saves it', () => {
    localStorage.setItem(THEME_KEY, 'dark');
    mount();
    expect(screen.getByRole('button')).toHaveTextContent('dark:true');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveTextContent('light:false');
    expect(localStorage.getItem(THEME_KEY)).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('a nonsense saved value gives light', () => {
    localStorage.setItem(THEME_KEY, 'purple');
    mount();
    expect(screen.getByRole('button')).toHaveTextContent('light:false');
  });

  it('does not crash when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
    mount();
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button')).toHaveTextContent('dark:true');
  });

  it('follows a change made in another tab', () => {
    mount();
    act(() => { window.dispatchEvent(new StorageEvent('storage', { key: THEME_KEY, newValue: 'dark' })); });
    expect(screen.getByRole('button')).toHaveTextContent('dark:true');
    act(() => { window.dispatchEvent(new StorageEvent('storage', { key: THEME_KEY, newValue: 'light' })); });
    expect(screen.getByRole('button')).toHaveTextContent('light:false');
  });

  it('updates the browser bar colour', () => {
    const meta = document.createElement('meta'); meta.name = 'theme-color'; meta.content = '#f8fafc'; document.head.appendChild(meta);
    mount();
    fireEvent.click(screen.getByRole('button'));
    expect(meta.getAttribute('content')).toBe('#020617');
    meta.remove();
  });
});
