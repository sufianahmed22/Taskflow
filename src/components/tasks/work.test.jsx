import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ViewsMenu from './ViewsMenu';
import BulkBar from './BulkBar';
import TaskBlockers from '../kanban/TaskBlockers';
import { TaskCard } from '../kanban/TaskCard';
import { friendlyMessage } from '../../utils/friendlyError';
import api from '../../api/axios';

vi.mock('../../api/axios', () => ({ default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() } }));
vi.mock('../ui/ConfirmDialog', () => ({ useConfirm: () => vi.fn().mockResolvedValue(true) }));
vi.mock('@dnd-kit/sortable', () => ({ useSortable: () => ({ attributes: {}, listeners: {}, setNodeRef: () => {}, transform: null, transition: null, isDragging: false }) }));
vi.mock('@dnd-kit/utilities', () => ({ CSS: { Translate: { toString: () => '' } } }));

const presets = [{ id: 'p1', name: 'My overdue tasks', filters: { onlyMine: true, overdue: true }, preset: true }];
beforeEach(() => vi.clearAllMocks());

describe('views menu', () => {
  it('applies a ready-made view and saves the current filters with a name', async () => {
    api.get.mockResolvedValue({ data: { data: { presets, views: [{ id: 'v1', name: 'Urgent', filters: { priority: 'urgent' } }], max: 20 } } });
    api.post.mockResolvedValue({ data: {} });
    const onApply = vi.fn();
    render(<ViewsMenu workspaceId="w1" currentFilters={{ priority: 'high' }} hasFilters onApply={onApply} />);
    fireEvent.click(screen.getByRole('button', { name: 'Views' }));
    fireEvent.click(await screen.findByRole('button', { name: 'My overdue tasks' }));
    expect(onApply).toHaveBeenCalledWith({ onlyMine: true, overdue: true });
    expect(screen.getByText('Showing the view My overdue tasks.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Save current filters as a view' }));
    fireEvent.change(screen.getByLabelText('Name of the view'), { target: { value: 'High ones' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save view' }));
    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/workspaces/w1/views', { name: 'High ones', filters: { priority: 'high' } }));
  });
  it('removes my view, and cannot save without filters', async () => {
    api.get.mockResolvedValue({ data: { data: { presets, views: [{ id: 'v1', name: 'Urgent', filters: {} }], max: 20 } } });
    api.delete.mockResolvedValue({ data: {} });
    render(<ViewsMenu workspaceId="w1" currentFilters={{}} hasFilters={false} onApply={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Views' }));
    expect(await screen.findByRole('button', { name: 'Save current filters as a view' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Remove the view Urgent' }));
    await waitFor(() => expect(api.delete).toHaveBeenCalledWith('/workspaces/w1/views/v1'));
  });
});

describe('bulk bar', () => {
  const sel = [{ _id: 't1', projectId: { _id: 'p1' } }, { _id: 't2', projectId: 'p1' }, { _id: 't3', projectId: { _id: 'p2' } }];
  it('sends one request per project and lists the tasks that failed', async () => {
    api.post.mockResolvedValueOnce({ data: { data: { results: [{ taskId: 't1', ok: true }, { taskId: 't2', ok: false, title: 'Two', message: 'This task is waiting for "X". Finish it first.' }] } } })
      .mockResolvedValueOnce({ data: { data: { results: [{ taskId: 't3', ok: true }] } } });
    const onDone = vi.fn();
    render(<BulkBar selected={sel} members={[]} onDone={onDone} onCancel={() => {}} />);
    expect(screen.getByText('3 tasks selected')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(await screen.findByText('2 changed, 1 could not be changed.')).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledWith('/projects/p1/tasks/bulk', { taskIds: ['t1', 't2'], action: 'move', value: 'todo' });
    expect(api.post).toHaveBeenCalledWith('/projects/p2/tasks/bulk', { taskIds: ['t3'], action: 'move', value: 'todo' });
    expect(screen.getByText(/"Two": This task is waiting for/)).toBeInTheDocument();
    expect(onDone).toHaveBeenCalledWith(2);
  });
  it('needs a person before adding one, and sends no value for archive', async () => {
    api.post.mockResolvedValue({ data: { data: { results: [{ taskId: 't1', ok: true }] } } });
    render(<BulkBar selected={[sel[0]]} members={[{ user: { _id: 'u1', name: 'Ann' } }]} onDone={() => {}} onCancel={() => {}} />);
    fireEvent.change(screen.getByLabelText('What do you want to do?'), { target: { value: 'assign' } });
    expect(screen.getByRole('button', { name: 'Apply' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('What do you want to do?'), { target: { value: 'archive' } });
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));
    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/projects/p1/tasks/bulk', { taskIds: ['t1'], action: 'archive' }));
  });
});

describe('dependencies', () => {
  const task = { _id: 't1', projectId: 'p1', blockedBy: [{ _id: 'b1', title: 'Write spec', status: 'todo' }] };
  it('lists what the task waits for and saves a changed list', async () => {
    api.get.mockResolvedValue({ data: { data: { tasks: [{ _id: 't1', title: 'Me' }, { _id: 'b1', title: 'Write spec' }, { _id: 'b2', title: 'Design' }] } } });
    api.patch.mockResolvedValue({ data: { data: { task } } });
    render(<TaskBlockers task={task} canEdit onSaved={() => {}} />);
    expect(screen.getByText(/Write spec/)).toBeInTheDocument();
    expect(screen.getByText(/not done yet/)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('option', { name: 'Design' })).toBeInTheDocument());
    expect(screen.queryByRole('option', { name: 'Me' })).toBeNull();
    fireEvent.change(screen.getByLabelText('Add a task it waits for'), { target: { value: 'b2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    await waitFor(() => expect(api.patch).toHaveBeenCalledWith('/tasks/t1', { blockedBy: ['b1', 'b2'] }));
  });
  it('shows a plain error for a circle and hides itself when empty and read-only', async () => {
    api.get.mockResolvedValue({ data: { data: { tasks: [{ _id: 'b2', title: 'Design' }] } } });
    api.patch.mockRejectedValue({ response: { status: 400, data: { message: 'Those tasks would wait for each other in a circle. Remove one of them.' } } });
    render(<TaskBlockers task={task} canEdit onSaved={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Stop waiting for Write spec' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('circle');
    const { container } = render(<TaskBlockers task={{ _id: 'x', projectId: 'p', blockedBy: [] }} canEdit={false} />);
    expect(container).toBeEmptyDOMElement();
  });
  it('marks a blocked card with a text label', () => {
    render(<TaskCard task={{ ...task, title: 'B', priority: 'low', status: 'todo' }} onClick={() => {}} columns={[]} />);
    expect(screen.getByText('Blocked')).toBeInTheDocument();
    render(<TaskCard task={{ _id: 'z', title: 'Free', priority: 'low', status: 'todo', blockedBy: [{ _id: 'b', status: 'done' }] }} onClick={() => {}} columns={[]} />);
    expect(screen.getAllByText('Blocked')).toHaveLength(1);
  });
  it('keeps the server sentence for a blocked move and for a full view list', () => {
    const e = (status, message) => ({ response: { status, data: { message } } });
    expect(friendlyMessage(e(409, 'This task is waiting for "Spec". Finish it first.'))).toMatch(/waiting for "Spec"/);
    expect(friendlyMessage(e(409, 'You can save up to 20 views. Remove one first.'))).toMatch(/20 views/);
  });
});
