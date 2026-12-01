// Single source of truth for every "How to use" screen (public page, Dashboard tab, help panel).
import { everyone } from './everyone.js';
import { owner } from './owner.js';
import { admin } from './admin.js';
import { supervisor } from './supervisor.js';
import { member } from './member.js';
import { superadmin } from './superadmin.js';

export {
  RULES, TIERS, TASK_LIFECYCLE, GLOSSARY, SITE_FAQ, JOB_LABELS, JOB_IDS, GUIDE_ROUTES, BANNED_JARGON,
} from './shared.js';

import { ACCOUNT_PROBLEMS, EMAIL_PROBLEMS, FILE_PROBLEMS, MENTION_PROBLEMS, REPEAT_PROBLEMS, REPORT_PROBLEMS, CALENDAR_PROBLEMS, POINTS_PROBLEMS, BOARD_PROBLEMS, SECURITY_PROBLEMS, AUDIT_PROBLEMS, WORK_PROBLEMS } from './shared.js';

// Account help (password, email confirmation) is shown to every job except the SuperAdmin
const withAccountHelp = (guide) => ({ ...guide, problems: [...(guide.problems || []), ...ACCOUNT_PROBLEMS, ...EMAIL_PROBLEMS, ...FILE_PROBLEMS, ...MENTION_PROBLEMS, ...REPEAT_PROBLEMS, ...REPORT_PROBLEMS, ...CALENDAR_PROBLEMS, ...POINTS_PROBLEMS, ...BOARD_PROBLEMS, ...SECURITY_PROBLEMS, ...AUDIT_PROBLEMS, ...WORK_PROBLEMS] });

export const GUIDES = {
  everyone,
  owner: withAccountHelp(owner),
  admin: withAccountHelp(admin),
  supervisor: withAccountHelp(supervisor),
  member: withAccountHelp(member),
  superadmin,
};

export const getGuide = (jobId) => GUIDES[jobId] || null;
