// ONE place for the words people see on screen.
// Only the DISPLAY text lives here. The values the server stores and sends
// (for example "in-review") never change.

export const STATUS_LABELS = {
  todo: 'To Do',
  'in-progress': 'In Progress',
  'in-review': 'Waiting for review',
  done: 'Done',
};

export const REVIEW_LABELS = {
  none: 'Not sent yet',
  pending_review: 'Waiting for approval',
  passed: 'Approved',
  approved: 'Approved',
  rejected: 'Sent back for changes',
};

export const PRIORITY_LABELS = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent',
};

export const ROLE_LABELS = {
  owner: 'Workspace Owner',
  admin: 'Admin',
  member: 'Team Member',
};

// Field / concept names
export const TERM_LABELS = {
  assignee: 'Assigned to',
  assignees: 'Assigned to',
  isFlagged: 'Needs help',
  supervisor: 'Project supervisor (checks the work)',
  supervisorId: 'Project supervisor (checks the work)',
  isDailyTask: '24-hour task',
  labels: 'Labels',
  archive: 'Archive',
  reviewStatus: 'Review status',
};

const lookup = (table, key, fallback) => {
  if (key === undefined || key === null || key === '') return fallback ?? '';
  return table[key] ?? fallback ?? String(key);
};

export const statusLabel = (key) => lookup(STATUS_LABELS, key);
export const reviewLabel = (key) => lookup(REVIEW_LABELS, key);
export const priorityLabel = (key) => lookup(PRIORITY_LABELS, String(key || '').toLowerCase());
export const roleLabel = (key) => lookup(ROLE_LABELS, String(key || '').toLowerCase());
export const termLabel = (key) => lookup(TERM_LABELS, key);

// Short explanations used by the little "i" buttons (InfoTip). Plain words, no jargon.
export const HELP_TIPS = {
  dailyTask:
    'A 24-hour task must be finished within 24 hours. If it is late, the person it is assigned to loses 10 points.',
  reviewStatus:
    'After you finish your work you send it for review. A person who checks the work then approves it or sends it back with a note.',
  supervisor:
    'The project supervisor is the person who checks finished work in one project and says yes (approve) or no (send back).',
  labels: 'Labels are small coloured tags. Use them to group tasks, for example "Design" or "Urgent".',
  archive:
    'Archiving puts a project away. Nobody can change it, but nothing is lost. The Owner can restore it. It can only be deleted for good after 90 days.',
  needsHelp: 'This task is stuck. Someone asked for help, and a supervisor or the Owner needs to answer.',
  points: 'Points show how much work you finished. You get +15 when your work is approved.',
};

// Email choices on the Settings page (Group 0). Keys match what the server stores.
export const EMAIL_MODE_LABELS = {
  instant: 'Right away',
  daily: 'Once a day',
  off: 'Never',
};

export const EMAIL_GROUP_LABELS = {
  assignments: { title: 'Tasks given to me', hint: 'When someone gives you a task.' },
  reviews: { title: 'Task checks', hint: 'When your work is approved or sent back, or when a task is ready for you to check.' },
  flags: { title: 'Problem reports', hint: 'When someone answers or raises a problem you reported.' },
  mentions: { title: 'When someone mentions me', hint: 'When someone writes your name with @ in a comment.' },
  comments: { title: 'New comments', hint: 'Comments on tasks you follow.' },
  other: { title: 'Everything else', hint: 'Invitations and other news.' },
};

// Words for sign-in help pages and the "confirm your email" banner (Group 1)
export const AUTH_TEXT = {
  forgotTitle: 'Forgot your password?',
  forgotIntro: 'Type your email address. We will send you a link to choose a new password.',
  forgotSent: 'If that email has an account, we have sent a message with the next steps.',
  forgotSentHelp: 'The link works for 60 minutes. Look in your spam folder if you do not see it. Signed up with Google? Just use "Continue with Google" to get in.',
  emailInvalid: 'Please type a real email address, like name@company.com.',
  resetTitle: 'Choose a new password',
  resetIntro: 'Pick a password you do not use anywhere else.',
  passwordShort: 'Use at least 8 characters.',
  passwordMismatch: 'The two passwords are not the same.',
  resetDone: 'Your password was changed. Please sign in with the new one.',
  linkBad: 'This link does not work any more. It may be too old or already used. Please ask for a new one.',
  verifyTitle: 'Confirming your email',
  verifyDone: 'Your email is confirmed. Thank you!',
  verifyBadHelp: 'Use "Send it again" in the yellow bar at the top of the app to get a fresh link.',
  bannerText: 'Please confirm your email address ({email}). We sent you a message with a button to press.',
  bannerSent: 'We sent a new message. Please check your inbox.',
};

// Files on tasks (Group 3)
export const FILE_TEXT = {
  tab: 'Files',
  choose: 'Choose files',
  drop: 'Drag files here, or press the button.',
  rules: 'Up to 5 files at a time, 10 MB each. Pictures, PDF, Word, Excel, PowerPoint and text files (.txt, .csv, .md).',
  empty: 'No files yet.',
  notSetUp: 'File uploads are not turned on for this site yet. Ask the person who runs your workspace to set them up.',
  tooBig: 'is bigger than 10 MB.',
  tooMany: 'You can add up to 5 files at a time.',
  wrongKind: 'is a kind of file we do not accept.',
  added: 'Added.',
  removed: 'File removed.',
  readOnly: 'You are only looking. The SuperAdmin cannot add or remove files.',
};

// Repeating tasks (Group 5)
export const REPEAT_TEXT = {
  heading: 'Repeat',
  turnOn: 'Make this task come back again and again',
  every: 'Every',
  units: { daily: 'day(s)', weekly: 'week(s)', monthly: 'month(s)', yearly: 'year(s)' },
  onDays: 'On these days',
  days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  dayOfMonth: 'On day number',
  dayOfMonthHelp: 'If a month is shorter, the last day of that month is used.',
  startsOn: 'Starts on',
  endsOn: 'Stop after (optional)',
  at: 'New task appears at',
  dueIn: 'Due this many days after it appears (optional)',
  next: 'The next ones:',
  nextNone: 'No dates yet.',
  copyNote: 'This task is one copy of a repeating task. To change the repeat, open the first task of the series. Changes here only affect this copy.',
  firstNote: 'This is the first task of a repeating series. Changes to its title, people and details are used for the copies made from now on.',
  save: 'Save repeat',
  stop: 'Stop repeating',
  saved: 'Repeat saved.',
  stopped: 'This task will not repeat any more. Copies already made stay.',
  stoppedBadge: 'Repeat is finished',
  sameTimeZone: 'Times use the time zone of your computer.',
  noDaily: 'A 24-hour task cannot repeat.',
  every_desc: { daily: 'every day', weekly: 'every week', monthly: 'every month', yearly: 'every year' },
};

// Reports (Group 6)
export const REPORT_TEXT = {
  title: 'Reports',
  intro: 'See how the work is going. You only see numbers you are allowed to see.',
  scope: {
    workspace: 'Showing the whole workspace.',
    projects: 'Showing the projects you supervise.',
    me: 'Showing your own tasks.',
  },
  from: 'From',
  to: 'To',
  project: 'Project',
  allProjects: 'All projects',
  show: 'Show report',
  print: 'Print',
  download: 'Download as spreadsheet (CSV)',
  downloadTasks: 'All tasks',
  downloadPeople: 'People',
  downloadProjects: 'Projects',
  loading: 'Loading the report...',
  noWorkspace: 'Pick a workspace first.',
  cards: {
    created: 'Tasks made',
    completed: 'Tasks finished',
    open: 'Tasks still open',
    overdue: 'Late tasks',
    inReview: 'Waiting for review',
    onTime: 'Finished on time',
    avgDays: 'Days to finish (average)',
    hours: 'Hours worked',
  },
  none: 'Not enough data',
  chartTitle: 'Tasks finished each day',
  chartLabel: 'Bar chart: tasks finished each day in the chosen period. The same numbers are in the table below.',
  showTable: 'Show the numbers as a table',
  hideTable: 'Hide the table',
  colDate: 'Day',
  colMade: 'Made',
  colDone: 'Finished',
  byStatus: 'Tasks by status',
  byPriority: 'Open tasks by priority',
  byProject: 'Projects',
  people: 'People',
  colName: 'Name',
  colOpen: 'Open',
  colLate: 'Late',
  colHours: 'Hours',
  flags: 'Problem flags',
  flagsText: (r, o) => `${r} raised in this period, ${o} still open.`,
  statuses: { todo: 'To do', 'in-progress': 'In progress', 'in-review': 'In review', done: 'Done' },
  priorities: { low: 'Low', medium: 'Medium', high: 'High', urgent: 'Urgent' },
};

// Calendar link (Group 7)
export const CALENDAR_TEXT = {
  title: 'Calendar',
  intro: 'Put your tasks that have a due date into Google Calendar, Apple Calendar or Outlook. They stay up to date by themselves.',
  warning: 'Anyone who has this link can see the names of your tasks. Keep it private. You can make a new link or turn it off at any time.',
  off: 'The calendar link is off.',
  on: 'The calendar link is on. For safety it is shown only once, right after you make it.',
  turnOn: 'Turn on and make my link',
  newLink: 'Make a new link',
  turnOff: 'Turn off',
  linkLabel: 'Your calendar link',
  copy: 'Copy link',
  copied: 'Copied.',
  copyFailed: 'Copying did not work. Select the link and copy it yourself.',
  howTo: 'In your calendar app choose "Add calendar", then "From URL" (Google) or "Subscribe" (Apple, Outlook) and paste the link.',
  delayNote: 'Calendar apps check for changes now and then, so new tasks can take a few hours to show up.',
  confirmNewTitle: 'Make a new link?',
  confirmNewMessage: 'The old link will stop working right away. You will need to add the new link to your calendar app.',
  confirmOffTitle: 'Turn off the calendar link?',
  confirmOffMessage: 'Your calendar app will stop getting your tasks.',
  turnedOff: 'Calendar link turned off.',
  readOnly: 'The SuperAdmin has no tasks, so there is no calendar link.',
};

// Points: history and owner rules (Group 8)
export const POINTS_TEXT = {
  historyTitle: 'My points',
  balance: 'Your points now:',
  empty: 'No changes yet. You get points when your work is approved.',
  loadMore: 'Show older',
  loading: 'Loading...',
  reasons: {
    task_approved: (title) => `Your task was approved${title ? `: "${title}"` : ''}`,
    late_24h: (title) => `A 24-hour task was late${title ? `: "${title}"` : ''}`,
  },
  deletedTask: 'a task that was deleted',
  rulesTitle: 'Point rules',
  rulesIntro: 'Choose how many points your team gets and loses. Only the Owner can change this.',
  reviewPoints: 'Points for an approved task',
  penaltyPoints: 'Points lost when a 24-hour task is late',
  penaltyEnabled: 'Take points away for late 24-hour tasks',
  rangeHelp: 'Use a whole number from 0 to 100.',
  preview: (r, p, on) => `Now: +${r} for each approved task. ${on ? `-${p} when a 24-hour task is late.` : 'Nothing is taken away for late tasks.'}`,
  save: 'Save rules',
  saved: 'Rules saved.',
  notice: 'New rules count from now on. Points already given stay as they are.',
};

// Leaderboard, badges and streaks (Group 9)
export const BOARD_TEXT = {
  title: 'Leaderboard',
  intro: 'See who earned the most points in your workspace. Points come from approved tasks and go down for late 24-hour tasks.',
  period: 'Show',
  periods: { week: 'This week', month: 'This month', all: 'All time' },
  rank: 'Place',
  name: 'Name',
  points: 'Points',
  empty: 'Nobody has points in this time yet.',
  you: '(you)',
  myPoints: (points) => `You have ${points} points here.`,
  myPlace: (rank, points) => (rank ? `You are in place ${rank} with ${points} points.` : `You have ${points} points here.`),
  onlyYours: 'The full list is only for the workspace Owner and Admins. Here you can see your own points.',
  hiddenNote: 'You are hidden from the leaderboard. Only you can see your own points.',
  streak: (n) => (n > 0 ? `Your streak: ${n} day${n === 1 ? '' : 's'} in a row with an approved task.` : 'No streak right now. A task approved today starts one.'),
  optOutLabel: 'Hide me from the leaderboard',
  optOutHelp: 'Other people will not see your name or points. You can change this at any time.',
  badgesTitle: 'My badges',
  earned: 'Earned',
  notYet: 'Not yet',
  badgeProgress: (a, r) => `${a} approved tasks so far. ${r} approved in a row now.`,
  loading: 'Loading...',
};

// Two-step sign-in and devices (Group 10)
export const SECURITY_TEXT = {
  twoTitle: 'Two-step sign-in',
  twoIntro: 'Add a second lock. After your password, you type a 6-digit code from an app on your phone, like Google Authenticator or Microsoft Authenticator.',
  statusOn: 'Two-step sign-in is on.',
  statusOff: 'Two-step sign-in is off.',
  notAvailable: 'Two-step sign-in is not turned on for this site yet. Ask the person who runs the site.',
  turnOn: 'Turn on',
  step1: '1. Open your authenticator app and add an account. Scan this picture, or type the key under it.',
  qrLabel: 'Picture to scan with your authenticator app',
  keyLabel: 'Key to type if you cannot scan',
  step2: '2. Type the 6-digit code your app shows now.',
  codeLabel: '6-digit code',
  confirm: 'Turn on two-step sign-in',
  cancel: 'Cancel',
  recoveryTitle: 'Your recovery codes',
  recoveryHelp: 'Keep these in a safe place. Each code works one time if you lose your phone. They are shown only now.',
  copyCodes: 'Copy codes',
  downloadCodes: 'Download codes',
  copied: 'Copied.',
  savedThem: 'I saved my codes',
  codesLeft: (n) => `You have ${n} recovery code${n === 1 ? '' : 's'} left.`,
  newCodes: 'Make new recovery codes',
  newCodesNote: 'The old codes stop working.',
  turnOff: 'Turn off two-step sign-in',
  turnOffHelp: 'Type your password and a code from your app (or a recovery code).',
  password: 'Your password',
  codeOrRecovery: 'Code from your app, or a recovery code',
  doTurnOff: 'Turn off',
  nowOff: 'Two-step sign-in is off.',
  // login step
  loginTitle: 'Type your code',
  loginIntro: 'Open your authenticator app and type the 6-digit code for TaskFlow.',
  loginButton: 'Continue',
  useRecovery: 'I lost my phone: use a recovery code',
  useApp: 'Use the code from my app',
  recoveryLabel: 'Recovery code',
  recoveryHint: 'It looks like a1b2c-3d4e5',
  backToLogin: 'Start again',
  // devices
  devicesTitle: 'Your devices',
  devicesIntro: 'These are the places where you are signed in. If you see one you do not know, sign it out and change your password.',
  thisDevice: 'This device',
  lastUsed: 'Last used',
  signOut: 'Sign out',
  signOutOthers: 'Sign out all other devices',
  signedOut: 'Signed out.',
  signedOutOthers: (n) => (n ? `Signed out ${n} other device${n === 1 ? '' : 's'}.` : 'There were no other devices.'),
  noDevices: 'No devices found.',
};

export const AUDIT_TEXT = {
  title: 'Activity log',
  intro: 'See who did what in this workspace. Only Owners and Admins can open this page.',
  person: 'Person', allPeople: 'Everyone',
  project: 'Project', allProjects: 'All projects',
  action: 'What happened', allActions: 'Anything',
  from: 'From', to: 'To',
  show: 'Show', reset: 'Clear filters',
  download: 'Download as CSV file',
  loading: 'Loading the activity log…',
  none: 'Nothing matches these filters.',
  colWhen: 'When', colPerson: 'Person', colWhat: 'What happened', colProject: 'Project', colTask: 'Task',
  caption: 'Activity in this workspace, newest first',
  pageOf: (p, n) => `Page ${p} of ${n}`,
  newer: 'Newer', older: 'Older',
  noAccess: 'Only an Owner or an Admin can see the activity log.',
  actions: {
    project_created: 'Made a project', project_updated: 'Changed a project', project_archived: 'Archived a project', project_member_added: 'Added a person to a project', project_member_removed: 'Took a person off a project',
    task_created: 'Made a task', task_updated: 'Changed a task', task_status_changed: 'Moved a task', task_deleted: 'Deleted a task',
    comment_added: 'Wrote a comment', member_added: 'Added a person', member_removed: 'Removed a person', role_updated: 'Changed a role',
    attachment_added: 'Added a file', attachment_removed: 'Removed a file', point_rules_updated: 'Changed the point rules', workspace_settings_updated: 'Changed a workspace setting',
  },
};

export const GROWTH_TEXT = {
  tab: 'Growth',
  title: 'Growth',
  from: 'From', to: 'To', show: 'Show',
  loading: 'Loading the growth numbers…',
  activeTitle: 'Active workspaces',
  active7: 'Active in the last 7 days', active30: 'Active in the last 30 days',
  signupsDay: 'Sign-ups per day', signupsWeek: 'Sign-ups per week (weeks start on Monday)',
  retention: 'Do new people come back?',
  retentionHelp: 'Of the people who signed up in a week, how many did something in the 1st and the 4th week after.',
  colDate: 'Date', colWeek: 'Week starting', colSignups: 'Sign-ups', colCohort: 'Signed up', colW1: 'Back in week 1', colW4: 'Back in week 4',
  notYet: 'Not yet',
  chartLabel: 'Bar chart of sign-ups per day. The same numbers are in the table below.',
  showTable: 'Show the numbers as a table', hideTable: 'Hide the table',
  empty: 'No sign-ups in this range.',
};

export const WORK_TEXT = {
  views: 'Views',
  viewsHelp: 'Pick a saved set of filters, or save the filters you have now.',
  presets: 'Ready-made',
  mine: 'My views',
  noneSaved: 'You have not saved a view yet.',
  saveCurrent: 'Save current filters as a view',
  nameLabel: 'Name of the view',
  save: 'Save view',
  cancel: 'Cancel',
  remove: (n) => `Remove the view ${n}`,
  removed: 'The view was removed.',
  saved: 'The view was saved.',
  applied: (n) => `Showing the view ${n}.`,
  limit: (max) => `You can save up to ${max} views.`,
  select: 'Select tasks',
  doneSelecting: 'Stop selecting',
  selectedCount: (n) => `${n} task${n === 1 ? '' : 's'} selected`,
  pick: (title) => `Select ${title}`,
  action: 'What do you want to do?',
  actions: { move: 'Move to a column', assign: 'Add a person', unassign: 'Take a person off', priority: 'Change priority', archive: 'Archive finished tasks', unarchive: 'Bring archived tasks back', delete: 'Delete' },
  column: 'Column', person: 'Person', priority: 'Priority',
  apply: 'Apply',
  working: 'Working…',
  confirmDelete: (n) => `Delete ${n} task${n === 1 ? '' : 's'}? This cannot be undone.`,
  result: (ok, failed) => (failed ? `${ok} changed, ${failed} could not be changed.` : `All ${ok} changed.`),
  failedList: 'These could not be changed:',
  showArchived: 'Show archived tasks',
  blocked: 'Blocked',
  blockedHint: 'Waiting for another task to be done',
  blockedTitle: 'Waits for',
  blockedNone: 'This task does not wait for any other task.',
  blockedAdd: 'Add a task it waits for',
  blockedPick: 'Pick a task…',
  blockedRemove: (t) => `Stop waiting for ${t}`,
  blockedMax: 'A task can wait for up to 10 other tasks.',
  blockedDone: 'done',
  blockedOpen: 'not done yet',
  blockedLock: 'A task that waits for others cannot start, go to review or be finished until they are done.',
};

export const EXTRA_REPORT_TEXT = {
  group: 'Group by',
  byDay: 'Day',
  byWeek: 'Week (starts Monday)',
  chartWeek: 'Tasks finished each week',
  colWeek: 'Week starting',
  overdueTitle: 'Late tasks by project',
  colOverdue: 'Late tasks',
  colOldest: 'Oldest is late by (days)',
  noOverdue: 'No project has late tasks.',
  pdf: 'Save as PDF',
  pdfHelp: 'Your browser opens the print window. Choose "Save as PDF" as the printer.',
};

export const WORKLOAD_TEXT = {
  title: 'Workload',
  intro: 'How many open tasks each person has. A person is flagged when they have more than the limit.',
  limitLabel: 'Limit of open tasks per person',
  saveLimit: 'Save limit',
  saved: 'The limit was saved.',
  colName: 'Person', colOpen: 'Open tasks', colLate: 'Late', colWeek: 'Due this week', colState: 'State',
  none: 'Nobody has open tasks.',
  states: { over: 'Over the limit', near: 'Close to the limit', ok: 'Fine' },
  loading: 'Loading the workload…',
  caption: 'Open tasks per person',
};

export const TIMESHEET_TEXT = {
  title: 'Timesheet',
  intro: 'Hours you tracked with the task timer. Send a week in so an Owner or an Admin can approve it. An approved week is locked.',
  week: 'Pick any day in the week',
  person: 'Person',
  me: 'Me',
  everyone: 'Everyone',
  weekOf: (a, b) => `Week from ${a} to ${b}`,
  colDay: 'Day', colProject: 'Project', colTask: 'Task', colHours: 'Hours',
  caption: 'Hours per day and task',
  total: (h) => `Total: ${h} hours`,
  empty: 'No time was tracked in this week.',
  loading: 'Loading the timesheet…',
  status: { none: 'Not sent in yet.', submitted: 'Sent in, waiting for an answer.', approved: 'Approved. This week is locked.', rejected: 'Sent back.' },
  noteFrom: (n) => `Note: ${n}`,
  send: 'Send in this week',
  sendAgain: 'Send in again',
  sent: 'The week was sent in.',
  csv: 'Download as CSV file',
  tocheck: 'Timesheets to check',
  tocheckNone: 'Nothing is waiting for you.',
  approve: 'Approve',
  sendBack: 'Send back',
  noteLabel: 'Note for the person (needed when you send back)',
  answered: 'Done.',
  colName: 'Person', colWeek: 'Week starting',
};

export const CHARTS_TEXT = {
  burndown: 'Burndown: work left each day',
  burndownLabel: 'Line chart of tasks left each day compared with a straight line to zero. The same numbers are in the table below.',
  velocity: 'Velocity: tasks finished each week',
  velocityLabel: 'Bar chart of tasks finished each week. The same numbers are in the table below.',
  note: 'A task that was opened again counts as open today, so older days may be a little off.',
  colDate: 'Day', colLeft: 'Left', colIdeal: 'Straight line', colTotal: 'All tasks',
  colWeek: 'Week starting', colDone: 'Finished',
  average: (a) => `Average: ${a} tasks a week.`,
  showTable: 'Show the numbers as a table',
  hideTable: 'Hide the table',
  pickProject: 'Pick one project above to see its burndown and velocity.',
  loading: 'Loading the charts…',
};

export const WEEKLY_TEXT = {
  title: 'Weekly summary email',
  intro: 'Every Monday at 8:00 (your time) we email you how last week went in your workspace.',
  label: 'Send me the weekly summary',
  noEmail: 'Email is not turned on for this site yet, so nothing is sent right now. Your choice is saved.',
  saved: 'Saved.',
};

export const FEEDBACK_TEXT = {
  button: 'Send feedback',
  title: 'Send feedback',
  intro: 'Tell us an idea, a problem, or anything else. A person reads every note.',
  kind: 'What kind of note is this?',
  kinds: { idea: 'An idea', problem: 'A problem', other: 'Something else' },
  note: 'Your note',
  count: (n) => `${n} of 2000 letters`,
  min: 'Please write at least 10 letters.',
  includePath: (p) => `Include the page I was on (${p})`,
  privacy: 'We send only your note, the kind, your name, and the page address if you tick the box. No screenshots, no cookies, nothing from your browser storage.',
  send: 'Send note',
  sending: 'Sending…',
  cancel: 'Cancel',
  thanks: 'Thank you! Your note was sent.',
  close: 'Close',
  another: 'Send another note',
  superAdminNote: 'The SuperAdmin reads the notes people send. You cannot send one.',
  superAdminLink: 'Open the notes',
  admin: {
    tab: 'Feedback',
    empty: 'No notes yet.',
    caption: 'Notes sent with the feedback button, newest first',
    colWhen: 'When', colPerson: 'Person', colKind: 'Kind', colPage: 'Page', colNote: 'Note',
    all: 'All kinds',
    loading: 'Loading the notes…',
    older: 'Older', newer: 'Newer',
  },
};

// Members page (Owners and Admins)
export const MEMBERS_TEXT = {
  title: 'Members',
  intro: (name) => `Everyone in ${name}: invite people, change roles and remove people.`,
  noAccess: 'Only an Owner or an Admin can open the Members page.',
  noWorkspace: 'Pick a workspace first.',
  readOnly: 'You are looking at this page as the SuperAdmin. Nothing here can be changed.',
  listTitle: (n) => `Workspace members (${n})`,
  search: 'Search by name or email',
  searchNone: 'Nobody matches your search.',
  colMember: 'Member', colRole: 'Role', colJoined: 'Joined', colActions: 'Actions',
  you: 'You', owner: 'Owner',
  roleLabel: (name) => `Role of ${name}`,
  roles: { member: 'Member', admin: 'Admin', owner: 'Owner' },
  roleHelp: {
    member: 'Member (can see projects and work on tasks given to them)',
    admin: 'Admin (can manage projects and people)',
  },
  inviteButton: 'Invite member',
  inviteTitle: 'Invite a person',
  inviteIntro: 'Type their email address. If they already have an account they are added at once. If not, they get an invitation and join when they sign up or sign in.',
  inviteRole: 'Role',
  inviteRoleOnlyMember: 'People you invite join as Members. Only the Owner can invite an Admin.',
  inviteSend: 'Send invite',
  linkTitle: 'Invite link',
  linkIntro: 'Send this link to people you want in the workspace. They sign in, open it and click "Accept & Join Workspace". Everyone who joins this way is a Member.',
  pendingTitle: (n) => `Waiting to join (${n})`,
  note: 'Looking for the workspace name or the danger zone? They are in Settings.',
  settingsNote: 'Members, invitations and roles now live on the Members page.',
  settingsLink: 'Open Members',
};

// Start / complete a project (project details page)
export const PROGRESS_TEXT = {
  status: { planning: 'Not started', active: 'In progress', 'on-hold': 'On hold', completed: 'Completed', archived: 'Archived' },
  startedBy: (name, when) => `Started by ${name}${when ? ` on ${when}` : ''}`,
  completedBy: (name, when) => `Completed by ${name}${when ? ` on ${when}` : ''}`,
  notStartedHelp: 'Nobody has started this project yet.',
  start: 'Start project',
  starting: 'Starting...',
  startHelp: 'Press Start when you begin work. Tasks can still be added later.',
  complete: 'Complete project',
  completing: 'Completing...',
  noTasks: 'Add at least one task before you can complete the project.',
  tasksLeft: (n) => `${n} ${n === 1 ? 'task is' : 'tasks are'} not done yet.`,
  completeTitle: 'Complete this project?',
  completeMessage: 'Every task is done. The project will be marked as completed.',
  completeLose: ['If someone adds a new task later, the project goes back to "In progress" by itself.'],
  completeConfirm: 'Yes, complete it',
  doneNote: 'This project is completed.',
};

// Project team (project details page)
export const TEAM_TEXT = {
  title: (n) => `Project team (${n})`,
  intro: 'The supervisor and the people added to this project. Everyone in the workspace can still open the project.',
  caption: 'People on this project team',
  supervisor: 'Supervisor',
  add: 'Add team members',
  remove: 'Remove from project',
  removeFor: (name) => `Remove ${name} from the project`,
  empty: 'Nobody has been added to this project yet.',
  archivedNote: 'This project is archived. Bring it back to change its team.',
  pickerTitle: 'Add people to this project',
  pickerIntro: 'Only people who are already in this workspace are listed. To add someone new, invite them to the workspace first.',
  search: 'Search by name',
  nobodyLeft: 'Everyone in the workspace is already on this project.',
  nobodyMatches: 'Nobody matches your search.',
  chosen: (n) => `${n} chosen`,
  addChosen: (n) => (n === 1 ? 'Add 1 person' : `Add ${n} people`),
  cancel: 'Cancel',
  close: 'Close',
  working: 'Adding…',
  done: (name) => `${name} was added.`,
  failed: (name, why) => `${name} was not added: ${why}`,
  removeTitle: (name) => `Take ${name} off this project?`,
  removeLose: ['They are no longer on the project team.', 'Their tasks in this project stay as they are.'],
  removeConfirm: 'Yes, remove them',
  removed: (name) => `${name} was taken off the project.`,
  roles: { owner: 'Owner', admin: 'Admin', member: 'Member' },
};

// Interactive tutorial (public demo and the tutorial icon inside the dashboard)
export const TUTORIAL_TEXT = {
  sectionTitle: 'Try TaskFlow before you sign up',
  sectionText: 'Take a short, hands-on tour of the dashboard with a sample company. Nothing you do here is saved, and no real projects are shown.',
  button: 'Take the tutorial',
  chooserTitle: 'Choose your role',
  chooserHelp: 'Pick the job you want to see. You can come back and try the others later.',
  roles: {
    owner: { name: 'Workspace Owner', blurb: 'You run the workspace: create projects, invite people and see everything.' },
    admin: { name: 'Admin', blurb: 'You help the Owner: manage projects and members, but you cannot invite Admins.' },
    supervisor: { name: 'Project supervisor', blurb: 'You guide one project: add tasks, check the work and approve it.' },
    member: { name: 'Team member', blurb: 'You do the work: open your tasks, track your time and send work for review.' },
  },
  cancel: 'Cancel',
  barLabel: 'Tutorial mode',
  barText: 'Tutorial mode: sample data, nothing is saved.',
  restart: 'Restart demo',
  exit: 'Exit tutorial',
  next: 'Next',
  back: 'Back',
  skip: 'Skip tutorial',
  finish: 'Finish',
  stepOf: (n, total) => `Step ${n} of ${total}`,
  tourLabel: 'Tutorial step',
  pageBanner: 'Tutorial: you can look but not change anything. Nothing is saved.',
  stop: 'Stop tutorial',
  welcomeTitle: 'Welcome! Want a quick tour?',
  welcomeText: 'A short, look-only tour of your dashboard. Nothing can be changed during it. You can take it later with the Tutorials button at the top.',
  welcomeStart: 'Take a quick tour',
  welcomeLater: 'Not now',
  iconLabel: 'Tutorials',
  iconTitle: 'Take a tutorial of a page',
  pageChooserTitle: 'Which page do you want a tutorial for?',
  pageChooserHelp: 'The tutorial runs on the real page, but you can only look. Nothing will be changed.',
  hereNow: 'You are here',
  seen: 'Done before',
  needProject: 'Create a project first, then this tutorial will work.',
  signUpTitle: 'That was the tour',
  signUpText: 'You can keep clicking around the sample company, or start your own workspace for free.',
  signUp: 'Create your free workspace',
  keepExploring: 'Keep exploring',
};

// Loading pages on demand (keeps the first visit small)
export const LOADING_TEXT = {
  page: 'Loading…',
  updateTitle: 'TaskFlow has been updated',
  updateText: 'A newer version of the site is ready. Reload this page to carry on. Your work on the server is safe.',
  reload: 'Reload the page',
};

// Dashboard words for people who are new to project tools
export const DASH_TEXT = {
  title: 'Your dashboard',
  intro: 'See what needs you today, what is late, and how the work is going.',
  nowTitle: 'What needs you now',
  nowEmpty: 'When someone gives you a task, it shows up here.',
  seeAll: 'See all my tasks',
  openTasks: 'Open my tasks',
  seeProjects: 'See projects',
  notices: 'Notices',
  people: 'Manage people',
  metricRunning: 'Projects running',
  metricWorking: 'Tasks being worked on',
  metricFinished: 'Work finished',
  metricLate: 'Late tasks',
  myTasks: 'My tasks',
  comingUp: 'Coming up this week',
  comingUpCount: (n) => `${n} coming up`,
  comingUpEmpty: 'Nothing is due in the next 7 days.',
  due: 'Due',
  moreShow: 'Show charts and project progress',
  moreHide: 'Hide charts and project progress',
  moreHelp: 'Extra numbers for when you want the bigger picture.',
};

// Light / dark theme switch
export const THEME_TEXT = {
  toDark: 'Switch to dark mode',
  toLight: 'Switch to light mode',
  title: 'Colour theme',
  intro: 'Light is easiest in a bright room. Dark is gentler in a dim one. It is saved on this device only.',
  light: 'Light',
  dark: 'Dark',
};
