import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import RepeatEditor, { NewTaskRepeat, TaskRepeat, emptyRepeat, repeatPayload, repeatFromTask } from './RepeatEditor';
import api from '../../api/axios';

vi.mock('../../api/axios', () => ({ default: { post: vi.fn(), patch: vi.fn(), get: vi.fn(), defaults: { baseURL: '/api' } } }));

beforeEach(() => {
  vi.clearAllMocks();
  api.post.mockResolvedValue({ data: { data: { dates: ['2026-11-02', '2026-11-09'] } } });
});

describe('repeat settings', () => {
  it('leaves empty boxes out of what is sent', () => {
    expect(repeatPayload({ ...emptyRepeat(), weekdays: [3, 1], dueInDays: '' })).toEqual({ frequency: 'weekly', interval: 1, weekdays: [1, 3], time: '08:00' });
    expect(repeatPayload({ ...emptyRepeat(), frequency: 'monthly', dayOfMonth: '31', dueInDays: '2', endDate: '2027-01-01' })).toMatchObject({ dayOfMonth: 31, dueInDays: 2, endDate: '2027-01-01' });
  });
  it('turns a saved series back into form values', () => {
    expect(repeatFromTask({ frequency: 'daily', interval: 2, dueInDays: 0 })).toMatchObject({ frequency: 'daily', interval: 2, dueInDays: 0 });
    expect(repeatFromTask(null).frequency).toBe('weekly');
  });
});

describe('Repeat editor', () => {
  it('shows the next dates from the preview and has labelled fields', async () => {
    render(<RepeatEditor value={emptyRepeat()} onChange={() => {}} />);
    expect(screen.getByLabelText('Every')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'On these days' })).toBeInTheDocument();
    await waitFor(() => expect(screen.getAllByRole('listitem')).toHaveLength(2));
    expect(api.post).toHaveBeenCalledWith('/tasks/recurrence/preview', expect.objectContaining({ frequency: 'weekly' }));
  });
  it('shows a plain message when the preview fails', async () => {
    api.post.mockRejectedValue({ response: { status: 400, data: { message: 'The end date must not be before the start date.' } } });
    render(<RepeatEditor value={emptyRepeat()} onChange={() => {}} />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });
});

describe('New task repeat box', () => {
  it('turns the editor on and off, and is blocked for 24-hour tasks', () => {
    const onChange = vi.fn();
    const { rerender } = render(<NewTaskRepeat value={null} onChange={onChange} />);
    fireEvent.click(screen.getByLabelText(/come back again and again/));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ frequency: 'weekly' }));
    rerender(<NewTaskRepeat value={null} onChange={onChange} blocked />);
    expect(screen.getByLabelText(/come back again and again/)).toBeDisabled();
    expect(screen.getByText('A 24-hour task cannot repeat.')).toBeInTheDocument();
  });
});

describe('Repeat box on an existing task', () => {
  const series = { _id: 't1', recurrence: { frequency: 'daily', interval: 1, active: true } };
  it('explains that a copy cannot be changed', () => {
    render(<TaskRepeat task={{ _id: 't2', recurrenceParentId: 't1' }} canEdit />);
    expect(screen.getByText(/one copy of a repeating task/)).toBeInTheDocument();
    expect(screen.queryByText('Save repeat')).not.toBeInTheDocument();
  });
  it('stops a series', async () => {
    const onSaved = vi.fn();
    api.patch.mockResolvedValue({ data: { data: { task: { _id: 't1' } } } });
    render(<TaskRepeat task={series} canEdit onSaved={onSaved} />);
    fireEvent.click(screen.getByText('Stop repeating'));
    await waitFor(() => expect(api.patch).toHaveBeenCalledWith('/tasks/t1', { recurrence: null }));
    expect(await screen.findByText(/will not repeat any more/)).toBeInTheDocument();
    expect(onSaved).toHaveBeenCalled();
  });
  it('shows nothing to someone who only looks at a task without a repeat', () => {
    const { container } = render(<TaskRepeat task={{ _id: 't3' }} canEdit={false} />);
    expect(container).toBeEmptyDOMElement();
  });
  it('shows a friendly error when saving fails', async () => {
    api.patch.mockRejectedValue({ response: { status: 409, data: { message: 'A workspace can have up to 25 repeating tasks. Stop one before adding another.' } } });
    render(<TaskRepeat task={series} canEdit />);
    fireEvent.click(screen.getByText('Save repeat'));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });
});
