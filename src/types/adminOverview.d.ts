/**
 * Response types for GET /api/admin/overview (SuperAdmin only, read-only).
 *
 * Source of truth: server/controllers/adminController.js (getAdminOverview).
 * JSON has no Date or ObjectId type, so dates arrive as ISO 8601 strings and
 * ids as 24-character hex strings.
 */

/** Hex id of a database record, for example "64f1c0a2b3c4d5e6f7a8b9c0". */
export type ObjectIdString = string;

/** ISO 8601 date-time, for example "2026-10-28T12:30:00.000Z". */
export type IsoDateString = string;

/** Allowed values of Project.status (server/utils/constants.js, PROJECT_STATUS). */
export type ProjectStatus = 'planning' | 'active' | 'on-hold' | 'completed' | 'archived';

/** Envelope used by every successful API answer (server/utils/apiResponse.js, sendSuccess). */
export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
  /** Only present on paged answers. Not used by this endpoint. */
  meta?: Record<string, unknown>;
}

/** Envelope used by every failed API answer (sendError). A non-SuperAdmin gets 403. */
export interface ApiError {
  success: false;
  message: string;
  errors?: unknown;
}

/** Platform totals. */
export interface AdminMetrics {
  totalUsers: number;
  totalWorkspaces: number;
  totalProjects: number;
  totalTasks: number;
}

/** A person as shown in `recentUsers`. Never includes the password or email settings. */
export interface AdminRecentUser {
  _id: ObjectIdString;
  name: string;
  email: string;
  /** Points balance, starts at 100. */
  points: number;
  isSuperAdmin: boolean;
  /** Empty string when the person has no picture. */
  avatar: string;
  createdAt: IsoDateString;
}

/** The few user fields filled in when a workspace owner is looked up. */
export interface AdminOwnerSummary {
  _id: ObjectIdString;
  name: string;
  email: string;
  avatar: string;
}

/** Point rules of a workspace (defaults: 15, 10, true). */
export interface AdminPointRules {
  reviewPoints: number;
  penaltyPoints: number;
  penaltyEnabled: boolean;
}

/** One entry of `workspaces`: the workspace plus two counts. */
export interface AdminWorkspace {
  _id: ObjectIdString;
  name: string;
  slug: string;
  description: string;
  /** Null if the owner account no longer exists. */
  ownerId: AdminOwnerSummary | null;
  /** May be missing on workspaces created before point rules existed. */
  pointRules?: AdminPointRules;
  /** Open tasks per person before "over the limit" (1 to 100). May be missing on old workspaces; the app then uses 10. */
  workloadLimit?: number;
  /** Monday date ("YYYY-MM-DD") of the last weekly summary email, or an empty string. May be missing on old workspaces. */
  lastSummaryWeek?: string;
  createdAt: IsoDateString;
  updatedAt: IsoDateString;
  /** Internal version counter added by the database. */
  __v: number;
  /** Number of people in the workspace. */
  membersCount: number;
  projectsCount: number;
}

/** Workspace fields filled in on a project. */
export interface AdminProjectWorkspace {
  _id: ObjectIdString;
  name: string;
  slug: string;
}

/** Creator fields filled in on a project. */
export interface AdminProjectCreator {
  _id: ObjectIdString;
  name: string;
  email: string;
}

/** Supervisor fields filled in on a project. */
export interface AdminProjectSupervisor {
  _id: ObjectIdString;
  name: string;
  email: string;
  avatar: string;
}

/** One entry of `projects` (the 50 newest). */
export interface AdminProject {
  _id: ObjectIdString;
  /** Null if the workspace no longer exists. */
  workspaceId: AdminProjectWorkspace | null;
  name: string;
  description: string;
  status: ProjectStatus;
  /** Hex color such as "#6366f1". */
  color: string;
  startDate: IsoDateString | null;
  dueDate: IsoDateString | null;
  /** Null if the creator account no longer exists. */
  createdBy: AdminProjectCreator | null;
  /** Null when no supervisor is set or the account no longer exists. */
  supervisorId: AdminProjectSupervisor | null;
  /** People added to the project team (the supervisor is not repeated here). Empty on older projects. */
  memberIds: ObjectIdString[];
  isArchived: boolean;
  archivedAt: IsoDateString | null;
  createdAt: IsoDateString;
  updatedAt: IsoDateString;
  /** Internal version counter added by the database. */
  __v: number;
}

/** The `data` part of the answer. */
export interface AdminOverviewData {
  metrics: AdminMetrics;
  /** The 20 newest accounts, newest first. */
  recentUsers: AdminRecentUser[];
  /** Every workspace, newest first. */
  workspaces: AdminWorkspace[];
  /** The 50 newest projects, newest first. */
  projects: AdminProject[];
}

/** Full body of a successful GET /api/admin/overview answer. */
export type AdminOverviewResponse = ApiSuccess<AdminOverviewData>;
