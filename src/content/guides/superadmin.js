import { step, task, qa, word } from './shared.js';

export const superadmin = {
  id: 'superadmin',
  title: 'SuperAdmin (platform observer)',
  summary: 'You watch the whole platform. You can look at everything, but you cannot change anything.',
  who: 'There is only one SuperAdmin. You are not part of any team and never get tasks.',
  steps: [
    step('Open the SuperAdmin page', 'Click "SuperAdmin" in the left menu.', 'You see all workspaces and summary numbers.', '/admin'),
    step('Choose a workspace', 'Use the workspace list at the top of the menu to look inside one.', 'You can read its projects and tasks.', '/dashboard'),
    step('Remember: read only', 'Buttons that change data are hidden or refused.', "Nothing you do can break a team's work.", '/dashboard'),
  ],
  tasks: [
    task('sa-tutorial', 'Take a tutorial of a page', [
      'Look for the small "Tutorials" button (a cap icon) at the top of the page, next to the bell.',
      'Press it and pick the page you want to learn about. Only pages your job can open are in the list.',
      'A short tour opens on the real page. It is look-only: buttons are switched off, so nothing can change while you learn.',
      'Press "Stop tutorial" or Esc at any time. Pages you finished get a tick next to them.',
    ]),
    task('sa-observe', 'Look inside a workspace', [
      'Pick the workspace in "Current Workspace".',
      'Open Projects or Tasks to read them.',
      'You will see "Read-Only Observer" on pages you cannot edit.',
    ]),
    task('sa-feedback', 'Read the feedback people sent', [
      'Open the SuperAdmin page and press "Feedback". Every note sent from the "Send feedback" page of the app shows up here, newest first.',
      'Pick a kind to narrow the list. You see the name, the page (if they shared it) and the note. Email addresses are never shown.',
    ]),
    task('sa-growth', 'See how the site is growing', [
      'Open the SuperAdmin page and press "Growth".',
      'Pick two dates (at most one year apart) and press "Show".',
      'Read sign-ups, active workspaces and how many new people come back. The tables hold the same numbers as the chart.',
    ]),
  ],
  can: ['See every workspace, project and task.', 'Edit the public developer profile shown on your Dashboard.'],
  cannot: [
    'Create or delete workspaces, projects or tasks.',
    'Change roles, invite people or remove people.',
    'Comment, track time, submit or approve work.',
    'Be assigned to tasks or be chosen as a project supervisor.',
  ],
  rules: ['The platform allows exactly one SuperAdmin.'],
  routine: ['Check the SuperAdmin page for new workspaces and activity.'],
  problems: [
    qa('Why does every button say it is read-only?', 'The SuperAdmin role is an observer. It cannot change team data.'),
    qa('Can I join a workspace?', 'No. SuperAdmin cannot join workspaces by invitation.'),
    qa('Where are my tasks?', 'You do not have tasks. Tasks cannot be assigned to the SuperAdmin.'),
  ],
  words: [word('Observer', 'Someone who can look but not touch.')],
};
