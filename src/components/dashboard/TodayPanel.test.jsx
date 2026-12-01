import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import TodayPanel from './TodayPanel';

const now = new Date(2026, 10, 9, 15, 0);
const day = (n) => new Date(2026, 10, 9 + n, 23, 0).toISOString();
const tasks = [
  { _id: 'a', title: 'Fix the logo', status: 'in-review', dueDate: day(-2), projectId: { name: 'Website' } },
  { _id: 'b', title: 'Write the menu', status: 'todo', dueDate: day(0) },
];
const mount = (props) => render(<MemoryRouter><TodayPanel name="Ann" greeting="Good afternoon" tasks={tasks} stats={{ tasks: { inReview: 0 } }} isLead={false} now={now} {...props} /></MemoryRouter>);

describe('TodayPanel', () => {
  it('greets, says what is late in one sentence, and offers one big next step', () => {
    mount();
    expect(screen.getByText('Good afternoon, Ann.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('You have 1 late task and 1 task due today.');
    expect(screen.getByRole('link', { name: /See what is late/ })).toHaveAttribute('href', '/tasks');
  });

  it('lists tasks with everyday dates and plain status words', () => {
    mount();
    const link = screen.getByRole('link', { name: /Fix the logo/ });
    expect(within(link).getByText('2 days late')).toBeInTheDocument();
    expect(within(link).getByText(/Website · Waiting for review/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Write the menu/ })).toHaveTextContent('Today');
  });

  it('is friendly when there is nothing yet', () => {
    mount({ tasks: [] });
    expect(screen.getByText('You have nothing to do right now.')).toBeInTheDocument();
    expect(screen.getByText('When someone gives you a task, it shows up here.')).toBeInTheDocument();
  });
});
