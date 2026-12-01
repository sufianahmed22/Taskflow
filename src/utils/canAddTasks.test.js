import { describe, it, expect } from 'vitest';
import { canAddTasksTo } from './roles';

const project = { supervisorId: { _id: 's1' }, isArchived: false };
describe('canAddTasksTo', () => {
  it('Owner, Admin and this project\'s supervisor can', () => {
    expect(canAddTasksTo({ _id: 'o' }, 'owner', project)).toBe(true);
    expect(canAddTasksTo({ _id: 'a' }, 'admin', project)).toBe(true);
    expect(canAddTasksTo({ _id: 's1' }, 'member', project)).toBe(true);
    expect(canAddTasksTo({ _id: 's1' }, 'member', { supervisorId: 's1' })).toBe(true);
  });
  it('team members, other supervisors, the SuperAdmin and archived projects cannot', () => {
    expect(canAddTasksTo({ _id: 't1' }, 'member', project)).toBe(false);
    expect(canAddTasksTo({ _id: 'x' }, 'member', { supervisorId: { _id: 's2' } })).toBe(false);
    expect(canAddTasksTo({ _id: 'sa', isSuperAdmin: true }, 'owner', project)).toBe(false);
    expect(canAddTasksTo({ _id: 'o' }, 'owner', { ...project, isArchived: true })).toBe(false);
    expect(canAddTasksTo({ _id: 'o' }, 'owner', null)).toBe(false);
  });
});
