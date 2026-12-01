import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from '../../context/ThemeContext';
import ThemeToggle from './ThemeToggle';

beforeEach(() => { localStorage.clear(); document.documentElement.className = ''; });
const mount = (props) => render(<ThemeProvider><ThemeToggle {...props} /></ThemeProvider>);

describe('ThemeToggle', () => {
  it('says what it will do and reports its state', () => {
    mount();
    const btn = screen.getByRole('button', { name: 'Switch to dark mode' });
    expect(btn).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(btn);
    const back = screen.getByRole('button', { name: 'Switch to light mode' });
    expect(back).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('is a real button with a big enough tap area, and works from the keyboard', () => {
    mount();
    const btn = screen.getByRole('button');
    expect(btn.tagName).toBe('BUTTON');
    expect(btn).toHaveAttribute('type', 'button');
    expect(btn.className).toMatch(/min-h-\[44px\]/);
    expect(btn.className).toMatch(/min-w-\[44px\]/);
    btn.focus();
    expect(document.activeElement).toBe(btn);
  });

  it('the labelled version shows the words', () => {
    mount({ variant: 'labelled' });
    expect(screen.getByText('Switch to dark mode')).toBeInTheDocument();
  });
});
