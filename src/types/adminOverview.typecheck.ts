// Compile-time check only (run `npx tsc --noEmit`). Shows the types accept a real answer.
import type { AdminOverviewResponse, ApiError } from './adminOverview';

export const sample: AdminOverviewResponse = {
  success: true,
  message: 'SuperAdmin platform overview retrieved',
  data: {
    metrics: { totalUsers: 1, totalWorkspaces: 1, totalProjects: 1, totalTasks: 1 },
    recentUsers: [{ _id: 'a'.repeat(24), name: 'A', email: 'a@x.test', points: 100, isSuperAdmin: false, avatar: '', createdAt: '2026-10-28T00:00:00.000Z' }],
    workspaces: [{ _id: 'b'.repeat(24), name: 'W', slug: 'w', description: '', ownerId: null, createdAt: '2026-10-28T00:00:00.000Z', updatedAt: '2026-10-28T00:00:00.000Z', __v: 0, membersCount: 1, projectsCount: 0 }],
    projects: [{ _id: 'c'.repeat(24), workspaceId: null, name: 'P', description: '', status: 'planning', color: '#6366f1', startDate: null, dueDate: null, createdBy: null, supervisorId: null, memberIds: [], isArchived: false, archivedAt: null, createdAt: '2026-10-28T00:00:00.000Z', updatedAt: '2026-10-28T00:00:00.000Z', __v: 0 }],
  },
};

export const failure: ApiError = { success: false, message: 'Access forbidden: SuperAdmin credentials required' };

// @ts-expect-error an unknown project status must be refused
export const badStatus: AdminOverviewResponse['data']['projects'][number]['status'] = 'paused';
