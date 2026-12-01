// What the tutorial says. One entry per page; each step points at a part of the page and explains it in plain words.
//  target:  a CSS selector, "text:Some Button" (the first button or link with that text) or "h:Some heading".
//           If the part is not on screen (for example an empty workspace), the step shows as a plain card instead.
//  roles:   leave out for "everyone"; otherwise only these roles see the step.
//  text:    a string, or an object with a `default` and a text for particular roles.
// Roles: owner, admin, supervisor, member (and superadmin, inside the real app only).

const step = (target, title, text, roles) => ({ target, title, text, ...(roles ? { roles } : {}) });

export const TUTORIAL_PAGES = [
  {
    id: 'dashboard', label: 'Dashboard', path: '/dashboard', match: ['/dashboard'], roles: ['owner', 'admin', 'supervisor', 'member'],
    steps: [
      step('main h1', 'Your dashboard', 'This is your home screen. It shows what matters today for your job, so you do not have to look around.'),
      step('[data-tour="workspace"]', 'Your workspace', 'Everything you see belongs to one workspace, the team you work with. If you belong to more than one, you switch here.'),
      step('[data-tour="today"]', 'What needs you now', 'Start here. One sentence tells you what is late or due today, and the big button takes you to the right place.'),
      step('main [class*="grid-cols-4"]', 'Numbers at a glance', { default: 'These cards count your projects and tasks, including what is late.', member: 'These cards count your own tasks, including what is late.' }),
      step('[role="tablist"]', 'Sections', 'Use the tabs to switch between the views of your dashboard.'),
      step('[aria-label*="otification" i]', 'Notices', 'The bell tells you when you are given a task, when work is reviewed, or when someone mentions you.'),
      step('[aria-label*="help" i]', 'Help on every page', 'The question mark opens short how-to steps for the page you are on.'),
    ],
  },
  {
    id: 'projects', label: 'Projects', path: '/projects', match: ['/projects'], exact: true, roles: ['owner', 'admin', 'supervisor', 'member'],
    steps: [
      step('main h1', 'Projects', 'A project is one piece of work with a goal, a supervisor and a team. Tasks live inside projects.'),
      step('text:New Project', 'Start a project', 'The Owner and Admins create projects here. A workspace can have two active projects at a time.', ['owner', 'admin']),
      step('main [class*="grid-cols-3"]', 'Project cards', { default: 'Each card shows the project name, its supervisor, its status and how much of the work is done. Click a card to open it.', member: 'Each card shows the project name, its status and how much of the work is done. Click a card to open it.' }),
      step('[aria-label="Project actions"]', 'Project menu', 'Edit the details, change the supervisor or archive a project. Only the Owner can archive.', ['owner', 'admin']),
    ],
  },
  {
    id: 'project', label: 'Project details', path: (ctx) => `/projects/${ctx.siteId}`, match: ['/projects/'], roles: ['owner', 'admin', 'supervisor', 'member'],
    steps: [
      step('main h1', 'A project', 'Everything about one project is here: its status, its tasks, its team and its messages.'),
      step('[data-testid="project-progress"]', 'Not started, in progress, completed', { default: 'The status shows where the project is. People on the team press "Start project" when work begins, and "Complete project" when every task is done.', member: 'The status shows where the project is. If you are on the team, press "Start project" when work begins, and "Complete project" when every task is done.' }),
      step('text:New task', 'Add a task', 'The Owner, Admins and this project\'s supervisor add tasks. Team members work on the tasks they are given.', ['owner', 'admin', 'supervisor']),
      step('main input[type="text"]', 'Find a task', 'Search or filter the tasks of this project. Click a task to open it right here.'),
      step('text:Project Team', 'The team', { default: 'See who is on the project. The Owner, Admins and the supervisor can add or remove people.', member: 'See who is on the project and who supervises it.' }),
      step('text:Board View', 'Board view', 'Open the same tasks as a board with columns, to move cards as work moves along.'),
    ],
  },
  {
    id: 'tasks', label: 'Tasks', path: '/tasks', match: ['/tasks'], roles: ['owner', 'admin', 'supervisor', 'member'],
    steps: [
      step('main h1', 'Tasks', { default: 'All the tasks of your workspace as a board. Each column is a stage: To Do, In Progress, Waiting for review and Completed.', member: 'Your tasks as a board. Each column is a stage: To Do, In Progress, Waiting for review and Completed.' }),
      step('main input[type="search"], main input[placeholder*="earch" i]', 'Search and filters', 'Find a task by words, project, priority or status. "Assigned to Me" shows only your tasks.'),
      step('text:New Task', 'New task', 'The Owner, Admins and project supervisors add tasks. Team members do not add tasks.', ['owner', 'admin', 'supervisor']),
      step('main h2', 'Move work along', 'Drag a card to the next column, or use its "Move to" menu. Only a supervisor, an Admin or the Owner can move a card to Completed.'),
      step('[data-task-card="true"]', 'Open a task', 'Click a card to read the details, log your time, add comments and files, and send it for review when you are done.'),
    ],
  },
  {
    id: 'members', label: 'Members', path: '/members', match: ['/members'], roles: ['owner', 'admin'],
    steps: [
      step('main h1', 'Workspace members', 'Everyone who belongs to this workspace is listed here with their job.'),
      step('text:Invite', 'Invite people', { default: 'Invite someone by email. The Owner can invite Members and Admins. Nobody can be invited as Owner.', admin: 'Invite someone by email. Admins can invite Members.' }),
      step('text:Copy invite link', 'Invite link', 'Share a link so people can join the workspace. The link only lets them join. You put them on a project yourself, from the project\'s team.'),
      step('main select', 'Change a job', 'Change what someone can do in the workspace.'),
    ],
  },
  {
    id: 'leaderboard', label: 'Leaderboard', path: '/leaderboard', match: ['/leaderboard'], roles: ['owner', 'admin', 'supervisor', 'member'],
    steps: [
      step('main h1', 'Leaderboard and badges', { default: 'People earn points when their work is approved, and lose some when a 24-hour task is late. The Owner and Admins see the full list.', supervisor: 'You see your own points here. The full list is for the Owner and Admins.', member: 'You see your own points here. The full list is for the Owner and Admins.' }),
      step('main label:has(input[type="radio"]), main fieldset', 'Week, month, all time', 'Switch the time range.'),
      step('main label:has(input[type="checkbox"])', 'Hide me', 'The Owner and Admins can hide themselves from the list.', ['owner', 'admin']),
      step('h:My badges', 'Badges', 'Badges are small rewards for good habits, like finishing five tasks in a row.'),
    ],
  },
  {
    id: 'reports', label: 'Reports', path: '/reports', match: ['/reports'], roles: ['owner', 'admin', 'supervisor', 'member'],
    steps: [
      step('main h1', 'Reports', { default: 'See how much work was done, by whom and when. Owners and Admins see the whole workspace, supervisors see their projects.', member: 'See how much of your own work was done, and when.' }),
      step('main dl', 'Key numbers', 'The main totals for the period you picked.'),
      step('#rep-chart', 'The chart', 'Work done over time. Change the period or group by week or month.'),
      step('#rep-dl', 'Download', 'Download a file for a spreadsheet, or print the page as a PDF.'),
    ],
  },
  {
    id: 'activity', label: 'Activity', path: '/activity', match: ['/activity'], roles: ['owner', 'admin'],
    steps: [
      step('main h1', 'Activity log', 'A record of who did what and when: projects, tasks, people and settings. Nothing is hidden or edited.'),
      step('main select, main input', 'Filter the log', 'Look for one person, one kind of action or one date range.'),
      step('text:Download as CSV', 'Download', 'Download the log as a file to keep or share.'),
    ],
  },
  {
    id: 'settings', label: 'Settings', path: '/settings', match: ['/settings'], roles: ['owner', 'admin', 'supervisor', 'member'],
    steps: [
      step('main h1', 'Settings', 'Your account and workspace options.'),
      step('h:General Workspace Info', 'Workspace info', { default: 'The workspace name and description. Only the Owner can change them.', member: 'The name of your workspace.' }),
      step('h:Text size', 'Make it easier to read', 'Choose a larger text size if it helps your eyes.'),
      step('h:Two-step sign-in', 'Keeping your account safe', 'Turn on two-step sign-in so a stolen password is not enough to get in.'),
      step('h:Your devices', 'Where you are signed in', 'See the devices you are signed in on, and sign out the ones you do not know.'),
      step('h:Point rules', 'Point rules', 'The Owner decides how many points an approved task earns and whether late tasks lose points.', ['owner']),
      step('h:Danger Zone', 'Danger zone', 'Deleting a workspace removes everything. Only the Owner can do it, and it asks you to confirm.', ['owner']),
    ],
  },
  {
    id: 'feedback', label: 'Send feedback', path: '/feedback', match: ['/feedback'], roles: ['owner', 'admin', 'supervisor', 'member'],
    steps: [
      step('main h1', 'Send feedback', 'Tell the team who runs TaskFlow what works, what does not, or what you would like.'),
      step('main form', 'Write your note', 'Choose idea, problem or other, write at least a few words and send it. Do not put passwords in it.'),
    ],
  },
  {
    id: 'admin', label: 'SuperAdmin overview', path: '/admin', match: ['/admin'], roles: ['superadmin'],
    steps: [
      step('main h1', 'SuperAdmin overview', 'You can look at every workspace for support and safety, but you cannot change anything.'),
      step('[role="tablist"]', 'Sections', 'Switch between workspaces, growth, audit and feedback.'),
    ],
  },
];

export const pageById = (id) => TUTORIAL_PAGES.find((p) => p.id === id);

export const pagesForRole = (role) => TUTORIAL_PAGES.filter((p) => p.roles.includes(role));

// The page whose tutorial fits the address you are on
export const pageForPath = (pathname, role) => {
  const pages = pagesForRole(role);
  const exact = pages.find((p) => p.exact && pathname === p.path);
  if (exact) return exact;
  return pages.find((p) => !p.exact && p.match.some((m) => (m.endsWith('/') ? pathname.startsWith(m) : pathname === m || pathname.startsWith(`${m}/`))))
    || pages.find((p) => p.match.some((m) => pathname === m));
};

const textFor = (text, role) => (typeof text === 'string' ? text : text[role] || text.default);

// The steps of one page for one role, ready to show
export const stepsForPage = (page, role, ctx = {}) =>
  page.steps
    .filter((s) => !s.roles || s.roles.includes(role))
    .map((s) => ({ target: s.target, title: s.title, text: textFor(s.text, role), route: typeof page.path === 'function' ? page.path(ctx) : page.path }));

// The whole tour of the public demo: a welcome, every page of the role, and a closing card
export const demoSteps = (role, ctx) => [
  { target: null, title: 'Welcome to the sample company', text: 'This is a pretend company with made-up people and projects. Click Next and we will walk through every screen. Nothing you do is saved.', route: '/dashboard' },
  ...pagesForRole(role).filter((p) => p.id !== 'admin').flatMap((p) => stepsForPage(p, role, ctx)),
  { target: null, title: 'That was the tour', text: 'You can keep clicking around the sample company, or start your own workspace for free.', route: '/dashboard', cta: { label: 'Create your free workspace', to: '/register' } },
];
