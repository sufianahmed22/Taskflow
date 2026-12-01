// Which "jobs" does this person have in the current workspace?
// Workspace role (owner / admin / member) + "project supervisor" (supervises at least one active project)
// + SuperAdmin (platform observer, not part of any team).
export const JOB_PRIORITY = ['owner', 'admin', 'supervisor', 'member'];

const idOf = (v) => String(v && v._id ? v._id : v || '');

export const countSupervisedProjects = (projects, userId) =>
  (projects || []).filter((p) => !p.isArchived && idOf(p.supervisorId) === String(userId)).length;

export const detectJobs = ({ user, role, projects }) => {
  if (!user) return [];
  if (user.isSuperAdmin) return ['superadmin'];
  const jobs = [];
  const r = String(role || '').toLowerCase();
  if (r === 'owner') jobs.push('owner');
  if (r === 'admin') jobs.push('admin');
  if (countSupervisedProjects(projects, user._id) > 0) jobs.push('supervisor');
  // Everybody who is not an Owner/Admin is a team member (an Owner/Admin does not need the member guide)
  if (r !== 'owner' && r !== 'admin') jobs.push('member');
  return JOB_PRIORITY.filter((j) => jobs.includes(j));
};

export const primaryJob = (jobs) => (jobs && jobs.length ? jobs[0] : 'member');
