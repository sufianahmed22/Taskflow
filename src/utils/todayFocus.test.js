import { describe, it, expect } from 'vitest';
import { dueText, buildFocus } from './todayFocus';

const now = new Date(2026, 10, 9, 15, 0); // 9 Nov 2026, afternoon
const day = (n) => new Date(2026, 10, 9 + n, 23, 30).toISOString();

describe('dueText', () => {
  it('says things in everyday words', () => {
    expect(dueText(day(0), now)).toBe('Today');
    expect(dueText(day(1), now)).toBe('Tomorrow');
    expect(dueText(day(3), now)).toBe('In 3 days');
    expect(dueText(day(-1), now)).toBe('1 day late');
    expect(dueText(day(-4), now)).toBe('4 days late');
    expect(dueText(undefined, now)).toBe('');
    expect(dueText('nonsense', now)).toBe('');
  });
});

describe('buildFocus', () => {
  const t = (id, dueDate, status = 'todo') => ({ _id: id, title: id, dueDate, status });

  it('counts late and due-today tasks, ignores finished ones, and puts the most urgent first', () => {
    const f = buildFocus({ tasks: [t('c', day(3)), t('a', day(-2)), t('b', day(0)), t('d', day(-5), 'done'), t('n', undefined)], now });
    expect(f.late).toBe(1);
    expect(f.dueToday).toBe(1);
    expect(f.items.map((i) => i.task._id)).toEqual(['a', 'b', 'c', 'n']);
    expect(f.sentence).toBe('You have 1 late task and 1 task due today.');
    expect(f.primary).toEqual({ label: 'See what is late', to: '/tasks' });
  });

  it('tells leads about work waiting for their check, members never', () => {
    const stats = { tasks: { inReview: 3 } };
    const lead = buildFocus({ tasks: [], stats, isLead: true, now });
    expect(lead.sentence).toBe('You have 3 tasks waiting for your check.');
    expect(lead.primary.label).toBe('Check work waiting for you');
    expect(buildFocus({ tasks: [], stats, isLead: false, now }).waiting).toBe(0);
  });

  it('has friendly wording when all is calm or empty', () => {
    expect(buildFocus({ tasks: [t('a', day(4))], now }).sentence).toBe('Nothing is late and nothing is due today.');
    const empty = buildFocus({ tasks: [], now });
    expect(empty.sentence).toBe('You have nothing to do right now.');
    expect(empty.primary.label).toBe('Open the tasks board');
  });

  it('shows at most five items', () => {
    const many = Array.from({ length: 9 }, (_, i) => t(`t${i}`, day(i)));
    expect(buildFocus({ tasks: many, now }).items).toHaveLength(5);
  });
});
