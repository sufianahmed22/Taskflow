// Which roles a person may give when inviting someone or changing a role.
// The server enforces the same rules; this only decides what is offered on screen.
//  - Owner: Member or Admin (a workspace has one Owner, so nobody is ever offered "Owner")
//  - Admin: Member only
//  - everyone else: nothing
export const roleChoices = (actorRole) => {
  if (actorRole === 'owner') return ['member', 'admin'];
  if (actorRole === 'admin') return ['member'];
  return [];
};

// Who may add tasks to a project: the Owner, the Admins, and the supervisor of THAT project.
// Team members only work on the tasks they are given. The server checks the same rule.
export const canAddTasksTo = (user, workspaceRole, project) => {
  if (!user || user.isSuperAdmin || !project || project.isArchived) return false;
  if (['owner', 'admin'].includes(workspaceRole)) return true;
  const sup = project.supervisorId?._id || project.supervisorId;
  return Boolean(sup) && String(sup) === String(user._id);
};

// Options for the role dropdown of an existing member. The current role is always listed (so the
// dropdown shows it correctly) but is disabled when the viewer is not allowed to give it.
export const roleOptionsFor = (actorRole, currentRole) => {
  const allowed = roleChoices(actorRole);
  const options = allowed.map((value) => ({ value, disabled: false }));
  if (currentRole && !allowed.includes(currentRole)) options.push({ value: currentRole, disabled: true });
  return options;
};
