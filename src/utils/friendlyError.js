// Turns server / network errors into: "what happened" + "what to do next".
// The original text is always kept in `details` so support can still see it.

const RULES = [
  // [pattern in the server message, what happened, what to do]
  [/Super Admin.*(read-only|observer|cannot)/i, 'The SuperAdmin account can only look. It cannot change anything.', 'Sign in with a normal account if you need to make changes.'],
  [/already (has|have) a subscription/i, 'You already have a plan.', 'Open Settings and press "Manage plan" to change or stop it.'],
  [/Only the Workspace Owner/i, 'Only the Workspace Owner can do this.', 'Ask the Owner of your workspace to do it for you.'],
  [/Only a Workspace Owner can grant the Owner role/i, 'Only the Workspace Owner can make someone an Owner.', 'Ask the Owner to change this role.'],
  [/Only the Project Supervisor can escalate/i, 'Only the project supervisor can pass a problem to the Owner.', 'Ask the supervisor of this project to pass it on.'],
  [/Only the Project Supervisor or Workspace Admin/i, 'Only the project supervisor or an Admin can do this.', 'Ask the supervisor of this project to do it.'],
  [/Only the Workspace Owner or Admin|Only a Workspace Owner or Admin|Only workspace Admins/i, 'Only an Owner or an Admin can do this.', 'Ask an Owner or an Admin to do it for you.'],
  [/Team Member accounts cannot create projects/i, 'Team Member accounts cannot create projects.', 'Ask an Owner or an Admin to create the project.'],
  [/Projects must first be archived/i, 'This project is not archived yet.', 'Archive the project first. It can be deleted for good after 90 days.'],
  [/Restore the project before changing its status/i, 'This project is archived, so its tasks cannot move.', 'Ask the Owner to restore the project, then try again.'],
  [/rejection note/i, 'A note is needed when you send work back.', 'Write what needs to change, then try again.'],
  [/Invalid email or password/i, 'The email or the password is not right.', 'Check both and try again. Use "Forgot password" if you are not sure.'],
  [/already exists/i, 'There is already an account with this email.', 'Sign in instead, or use a different email.'],
  [/invitation is invalid or has expired|Invitation token/i, 'This invitation does not work any more.', 'Ask the person who invited you to send a new one. Invitations last 30 days.'],
  [/confirm your own email/i, 'Please confirm your own email first.', 'Open the message we sent you and press the button, or use "Send it again" in the yellow bar at the top.'],
  [/password was changed/i, 'Your password was changed, so you were signed out.', 'Sign in again with the new password.'],
  [/A task can have at most \d+ files/i, 'This task already has 25 files.', 'Remove a file you do not need, then try again.'],
  [/archived\. Restore the project before adding files/i, 'This project is archived, so files cannot be added.', 'Ask the Owner to restore the project, then try again.'],
  [/File uploads are not set up/i, 'File uploads are not turned on for this site yet.', 'Ask the person who runs your workspace to set them up.'],
  [/Only the person who added a file/i, 'Only the person who added this file, the project supervisor, or an Owner or Admin can remove it.', 'Ask one of them to remove it.'],
  [/That code is not right/i, 'That code is not right.', 'The code in your app changes every 30 seconds and works only once. Wait for a new one and try again.'],
  [/Your password is not right/i, 'Your password is not right.', 'Check it and try again.'],
  [/Two-step sign-in is not turned on for this site/i, 'Two-step sign-in is not turned on for this site yet.', 'Ask the person who runs the site to switch it on.'],
  [/Two-step sign-in is already on/i, 'Two-step sign-in is already on.', 'Turn it off first if you want to set it up again.'],
  // The server's own sentence is already plain and exact here, so it is kept and only a next step is added
  [/This task is waiting for/i, (raw) => raw, 'Finish the task it waits for first, or remove it from "Waits for".'],
  [/wait for each other in a circle/i, (raw) => raw, 'Pick different tasks.'],
  [/A task that waits for others must start in To Do/i, (raw) => raw, 'Create it in To Do, then move it when its tasks are done.'],
  [/This project is archived\. Bring it back/i, 'This project is archived, so its tasks cannot be changed.', 'Ask the Owner to restore the project, then try again.'],
  [/You can save up to \d+ views/i, (raw) => raw, 'Remove a view you do not need, then save again.'],
  [/Only finished tasks can be archived/i, (raw) => raw, 'Move the task to Done first.'],
  [/Only the Owner, an Admin or the project supervisor can add tasks/i, 'Only the Owner, an Admin or the project supervisor can add tasks.', 'Ask one of them to add the task. You can work on the tasks you are given.'],
  [/Only the people on this project's team can start/i, 'Only people on this project\'s team can start it.', 'Ask the Owner, an Admin or the supervisor to add you to the team first.'],
  [/Only the people on this project's team, its supervisor/i, 'Only the project team, its supervisor, an Admin or the Owner can complete it.', 'Ask one of them to complete the project.'],
  [/already been started|already completed|Start the project before|on hold, so it cannot be started/i, (raw) => raw, 'Refresh the page to see the latest status.'],
  [/tasks? (is|are) still not done|at least one task before you complete/i, (raw) => raw, 'Finish the open tasks (or add a task), then try again.'],
  [/This is a tutorial/i, (raw) => raw, 'Close the tutorial if you want to make changes.'],
  [/Too many failed authentication/i, 'There were too many wrong tries.', 'Wait about 15 minutes, then try again.'],
  [/Too many requests/i, 'You are going too fast for the site.', 'Wait a few minutes, then try again.'],
  [/Invalid authentication token|no longer exists|log in again/i, 'You were signed out.', 'Sign in again to continue.'],
  [/not found/i, 'We could not find that. It may have been deleted or moved.', 'Go back and refresh the page.'],
];

const BY_STATUS = {
  400: ['Something in what you entered is not right.', 'Check the fields and try again.'],
  401: ['You are not signed in, or your sign-in ran out.', 'Sign in again to continue.'],
  403: ['You are not allowed to do this.', 'Ask your Workspace Owner or Admin to do it, or to change your job in Settings.'],
  404: ['We could not find that. It may have been deleted or moved.', 'Go back and refresh the page.'],
  409: ['Someone else changed this at the same time, or it already exists.', 'Refresh the page to see the latest version, then try again.'],
  413: ['What you tried to send is too big.', 'Make it smaller and try again.'],
  429: ['You are going too fast for the site.', 'Wait a few minutes, then try again.'],
};

const SERVER_PROBLEM = ['The site had a problem on its side.', 'Wait a moment and try again. If it keeps happening, tell the person who runs your workspace.'];
const NETWORK_PROBLEM = ['We could not reach the site.', 'Check your internet connection, then try again.'];

const DEFAULT_FALLBACK = ['Something went wrong.', 'Try again. If it keeps happening, tell the person who runs your workspace.'];

// Raw text the server sent (or the browser's own message)
export const rawErrorText = (error) =>
  error?.originalMessage ||
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  '';

// Main helper. Always returns { title, next, text, details, status }.
export const friendlyError = (error, fallback) => {
  const status = error?.response?.status;
  const raw = String(rawErrorText(error) || '').trim();
  let pair;

  if (!error?.response && (error?.code === 'ERR_NETWORK' || error?.request || /network/i.test(raw))) {
    pair = NETWORK_PROBLEM;
  } else if (error?.code === 'ECONNABORTED' || /timeout/i.test(raw)) {
    pair = ['The site took too long to answer.', 'Try again in a moment.'];
  } else {
    const rule = RULES.find(([re]) => re.test(raw));
    if (rule && (status === undefined || status >= 400)) {
      pair = [typeof rule[1] === 'function' ? rule[1](raw) : rule[1], rule[2]];
    } else if (status >= 500) {
      pair = SERVER_PROBLEM;
    } else if (BY_STATUS[status]) {
      pair = BY_STATUS[status];
    } else if (fallback) {
      pair = [fallback, 'Try again. If it keeps happening, tell the person who runs your workspace.'];
    } else {
      pair = DEFAULT_FALLBACK;
    }
  }

  const [title, next] = pair;
  return {
    title,
    next,
    text: `${title} ${next}`,
    details: raw && raw !== title ? raw : '',
    status,
  };
};

// One line for places that can only show text (for example a small error label).
export const friendlyMessage = (error, fallback) => friendlyError(error, fallback).text;

// Used by the axios response interceptor. It rewrites `error.response.data.message` so every page that
// already shows that text becomes friendly, and keeps the original in `error.originalMessage`.
// 400 errors (what you typed is wrong) keep the server's own, more exact text.
export const rewriteApiError = (error) => {
  if (!error || error.friendly) return error;
  const status = error.response?.status;
  const raw = String(rawErrorText(error) || '').trim();
  const matchesRule = RULES.some(([re]) => re.test(raw));
  const mustRewrite = !error.response || status === 401 || status === 403 || status === 409 || status === 429 || status >= 500 || (matchesRule && status !== 400);
  error.friendly = friendlyError(error);
  if (error.response?.data && typeof error.response.data === 'object') {
    error.originalMessage = raw;
    if (mustRewrite) error.response.data.message = error.friendly.text;
  } else if (!error.response) {
    error.originalMessage = raw;
    error.message = error.friendly.text;
  }
  return error;
};
