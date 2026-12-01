// Shared building blocks for the "How to use" guides.
// Plain language on purpose. Every rule below was checked against the server code (see `source`).
// Button and menu names are the exact words shown in the app.

export const step = (title, action, result, link) => ({ title, action, result, ...(link ? { link } : {}) });
export const task = (id, title, steps) => ({ id, title, steps });
export const qa = (q, a) => ({ q, a });
export const word = (term, meaning) => ({ term, meaning });

export const RULES = {
  startingPoints: { text: 'Everyone starts with 100 points.', source: 'server/models/User.js' },
  approvalPoints: { text: 'When a task is approved, each person assigned to it gets the approval points of the workspace (15 by default) - only once per task.', source: 'server/controllers/taskController.js (passReview), server/services/pointsLedger.js' },
  latePenalty: { text: 'A 24-hour task that is still not done after its deadline costs each assigned person points (10 by default, the Owner can change or switch this off). It is checked every few minutes, and a task that is Waiting for review or Done is never charged.', source: 'server/jobs/dailyPenaltyJob.js' },
  projectLimit: { text: 'A workspace can have at most 2 active projects. Archived projects do not count.', source: 'server/controllers/projectController.js (createProject)' },
  workspaceLimit: { text: 'Each Workspace Owner account can create 1 workspace.', source: 'server/controllers/workspaceController.js (createWorkspace)' },
  archiveLock: { text: 'An archived project can be deleted for good only after it has been archived for 90 days, and only by the Owner.', source: 'server/controllers/projectController.js (deleteProject)' },
  inviteDays: { text: 'Invitation links work for 30 days.', source: 'server/controllers/invitationController.js' },
};

export const TIERS = [
  { name: 'Bronze Member', from: 0 },
  { name: 'Silver Contributor', from: 150 },
  { name: 'Gold Master', from: 300 },
  { name: 'Diamond Legend', from: 500 },
];

export const TASK_LIFECYCLE = [
  { stage: 'To Do', meaning: 'Work that has not started.', who: 'Anyone who can edit the task can move it here.' },
  { stage: 'In Progress', meaning: 'Someone is working on it.', who: 'The person assigned, the creator, the project supervisor, an Admin or the Owner.' },
  { stage: 'Waiting for review', meaning: 'The work is finished and waiting for the project supervisor to check it.', who: 'The person assigned clicks "Submit for Review". Dragging a card here does the same.' },
  { stage: 'Done', meaning: 'The work was checked and accepted.', who: 'Only the project supervisor, an Admin or the Owner. Team members cannot mark their own work Done.' },
  { stage: 'Sent back', meaning: 'The supervisor rejected the work and wrote what to fix. The task returns to In Progress with their note on it.', who: 'Project supervisor, Admin or Owner.' },
];

export const GLOSSARY = [
  { term: 'Workspace', meaning: "Your team's space. It holds the people, projects and tasks of one team or company." },
  { term: 'Project', meaning: 'A bigger goal inside a workspace, such as "New website". It holds many tasks.' },
  { term: 'Task', meaning: 'One piece of work. It sits on a board in a column: To Do, In Progress, Waiting for review or Done.' },
  { term: 'Project supervisor', meaning: 'The person who checks the finished work of a project and approves it or sends it back.' },
  { term: 'Assigned to', meaning: 'The people responsible for a task. Their names show on the card.' },
  { term: 'Waiting for review', meaning: 'The status of a task whose work is done and is waiting for the supervisor.' },
  { term: 'Points', meaning: 'A score for good work. You earn points when work is approved and lose points for late 24-hour tasks.' },
  { term: '24-hour task', meaning: 'A task with a one-day deadline. If it is late, the people assigned lose points.' },
  { term: 'Needs help (problem flag)', meaning: 'A message on a task that says "I am stuck". It goes to the project supervisor.' },
  { term: 'Archive', meaning: 'Hide a finished project without deleting it. The Owner can bring it back with "Restore Project".' },
  { term: 'Invite link', meaning: 'A web address you send to someone so they can join your workspace.' },
  { term: 'Label', meaning: 'A short tag on a task, like "design" or "urgent". Labels are always saved in small letters.' },
  { term: 'Subtask / checklist', meaning: 'Small steps inside a task that you can tick off.' },
  { term: 'Timer', meaning: 'A stopwatch on a task. It records how long you worked.' },
  { term: 'Notification', meaning: 'A message in the bell icon that tells you something happened, like a new task for you.' },
];

export const SITE_FAQ = [
  { q: 'Do I need to pay or install anything?', a: 'No. TaskFlow runs in your web browser. Open the website, create an account and start.' },
  { q: 'What is the difference between a Workspace Owner account and a Team Member account?', a: 'You choose this when you register. A Workspace Owner account can create a workspace (1 per account) and invite people. A Team Member account joins workspaces that other people created. It cannot create workspaces or projects.' },
  { q: "How do I join my team's workspace?", a: 'Ask the Owner or an Admin for an invite. Open the link they send you, log in or create a Team Member account, then click "Accept & Join Workspace".' },
  { q: 'I forgot my password. What now?', a: 'Click "Forgot password?" on the Log in page and type your email. We email you a link that works for 60 minutes. Signed up with Google? Use "Continue with Google" instead.' },
  { q: 'Why does TaskFlow ask me to confirm my email?', a: 'It shows that the address is really yours. You can use TaskFlow while it is not confirmed, but you cannot invite people by email until you confirm it.' },
  { q: 'Will TaskFlow send me emails?', a: 'Yes, but you decide. In Settings > Emails you choose for each kind of news: right away, once a day (at 8 in the morning), or never. Emails go only to confirmed email addresses and never about things you did yourself.' },
  { q: 'Can I attach files to a task?', a: 'Yes. Open the task, click the "Files" tab and drag your files in. Pictures, PDF, Word, Excel, PowerPoint and text files work, up to 10 MB each and 25 per task.' },
  { q: 'Can I see my tasks in Google Calendar or another calendar?', a: 'Yes. In Settings, open the "Calendar" card and make your private link. Add it to your calendar app. Keep it private.' },
  { q: 'Can I make my account safer?', a: 'Yes. In Settings turn on "Two-step sign-in" and check "Your devices" to sign out places you do not use.' },
  { q: 'Is there a leaderboard? Can I hide from it?', a: 'Yes. Open "Leaderboard" in the menu. The full list is only for the workspace Owner and Admins. Team Members and Supervisors see their own points there, so there is nothing to hide. You also earn badges there.' },
  { q: 'Can I see how the work is going?', a: 'Yes. Open "Reports" in the menu. You can print it or download it as a spreadsheet.' },
  { q: 'Can a task come back every week or month?', a: 'Yes. Tick "Make this task come back again and again" when you make the task, or use the "Repeat" box on a task. You see the next dates before you save.' },
  { q: 'How do I get the attention of a teammate?', a: 'Write @ and pick their name in a comment or in the project messages. They get a message in the bell and, if they like, an email.' },
  { q: 'Can I sign in with Google?', a: 'Yes. Click the Google button on the Log in or Register page. Your Google email must be verified by Google.' },
  { q: 'Where can I read about what a button does?', a: 'Open the Dashboard and choose the "How to use" tab. It shows the steps for your job. You can also come back to this page at any time.' },
  { q: 'Why do my points change?', a: 'You gain points when your work is approved and lose points when a 24-hour task is late. The Owner decides how many. Open Settings > My points to see every change and its reason.' },
  { q: 'Who can see my tasks?', a: 'Everyone who is a member of the same workspace. People outside the workspace cannot see anything.' },
  { q: 'Can I use TaskFlow on my phone?', a: 'Yes. Open the same website on your phone. The menu opens with the button at the top of the screen.' },
];

// Account help that every job guide shows under "Common problems". Plain words, checked against
// server/controllers/authController.js (forgotPassword, resetPassword, verifyEmail, resendVerification).
export const ACCOUNT_PROBLEMS = [
  qa('I forgot my password.', 'On the Log in page click "Forgot password?", type your email and press "Send me the link". Open the email and press the button. The link works for 60 minutes and only once. If you ask twice, only the newest link works.'),
  qa('I did not get the password email.', 'Look in your spam folder and wait a few minutes. We send the same answer whether or not an account exists, so the page always says "If that email has an account...". You can ask up to 3 times per hour.'),
  qa('I signed up with Google. Can I reset a password?', 'There is no password to reset. Click "Continue with Google" on the Log in page.'),
  qa('I changed my password and got signed out.', 'This is on purpose. When a password changes, every other device is signed out. Sign in again with the new password.'),
  qa('There is a yellow bar asking me to confirm my email.', 'Open the email we sent you and press "Confirm my email". No email? Press "Send it again" in the yellow bar. Until you confirm, you can work as usual, but you cannot invite people by email.'),
];

export const EMAIL_PROBLEMS = [
  qa('How do I choose which emails I get?', 'Open Settings and find the "Emails" card. For each group (tasks given to me, task checks, problem reports, mentions, new comments, everything else) pick "Right away", "Once a day" or "Never". The bell inside TaskFlow always stays on.'),
  qa('I get too many emails.', 'In Settings > Emails switch a group to "Once a day" or "Never". Every email also has a "Stop these emails" link at the bottom. If many things happen at once, we join them into one email, and send at most 30 emails an hour.'),
  qa('I get no emails at all.', 'Emails only go to an email address you have confirmed (see the yellow bar at the top). Also look in your spam folder, and check Settings > Emails that the group is not set to "Never".'),
  qa('When does my daily summary arrive?', 'Once a day at 8 in the morning, at the time where your browser says you are. It is skipped when there is nothing new, and it leaves out news you already read in the bell.'),
];

export const FILE_PROBLEMS = [
  qa('It says "File uploads are not set up".', 'Files cannot be added on this site yet. Tell the person who runs your workspace. Everything else keeps working.'),
  qa('My file was refused.', 'We accept pictures (.png, .jpg, .gif, .webp), PDF, Word (.docx), Excel (.xlsx), PowerPoint (.pptx) and text files (.txt, .csv, .md), up to 10 MB each. The message names the file that was the problem. If one file in a group is refused, none are added.'),
  qa('The "Files" tab says the task already has 25 files, or the workspace is full.', 'Remove files you no longer need. A task can hold 25 files and a whole workspace 1 GB.'),
  qa('I cannot add a file to a task in an archived project.', 'Ask the Owner to restore the project first.'),
];

export const MENTION_PROBLEMS = [
  qa('The list of names does not open when I type @.', 'The list opens when @ comes after a space or at the start of the message. Type the first letters of the name. You only see people in your workspace.'),
  qa('Someone says they were not told about my @mention.', 'They are told in the bell right away. By email it depends on their choice in Settings > Emails ("When someone mentions me"). Make sure the name was picked from the list, so it shows highlighted in your message.'),
  qa('It says I can only mention people in this workspace, or up to 10 people.', 'Remove the extra names, or the person who is not a member of this workspace.'),
];

export const REPEAT_PROBLEMS = [
  qa('The new copy did not appear.', 'Copies are made every 15 minutes, at the time you chose. If the project is archived, nothing is made until the Owner restores it. After a long break, only one catch-up copy is made.'),
  qa('I chose the 31st but the month has fewer days.', 'The last day of that month is used, for example the 28th, 29th or 30th.'),
  qa('It says a workspace can have up to 25 repeating tasks.', 'Stop one you no longer need with "Stop repeating", then try again.'),
  qa('I cannot change the repeat on a task.', 'That task is a copy. Open the first task of the series and change the repeat there.'),
];

export const REPORT_PROBLEMS = [
  qa('I do not see other people in the report.', 'Team members only see their own numbers. Owners and Admins see everyone, and a supervisor sees the people in their own projects.'),
  qa('The report says to pick a shorter period.', 'A report can cover up to one year, and very large reports must be split. Pick fewer days or one project.'),
  qa('My spreadsheet shows a small apostrophe in front of some words.', 'That is on purpose. Text that starts with = + - or @ gets an apostrophe so the spreadsheet cannot run it as a formula.'),
];

export const CALENDAR_PROBLEMS = [
  qa('My calendar app says the link does not work.', 'The link may have been replaced or turned off. Open Settings > Calendar and make a new link, then add it again.'),
  qa('A new task is not in my calendar yet.', 'Calendar apps check for changes only now and then, and we keep the list for 5 minutes. Only open tasks with a due date that are given to you are shown.'),
  qa('I lost my calendar link.', 'It is shown only once for your safety. Open Settings > Calendar and press "Make a new link".'),
];

export const POINTS_PROBLEMS = [
  qa('My points went down and I do not know why.', 'Open Settings > My points. Every change is listed with the reason and the day. A late 24-hour task takes points away. The Owner decides how many.'),
  qa('My task was approved but I got no points.', 'Points are paid once for each task. If the task was approved before, or the Owner set the approval points to 0, nothing is added.'),
];

export const BOARD_PROBLEMS = [
  qa('I cannot see other people on the leaderboard.', 'The full list is only for the workspace Owner and Admins. Team Members and Supervisors see their own points. If you are the Owner or an Admin and someone is missing, they may have no points in the chosen time yet. Try "All time".'),
  qa('My streak went back to 0.', 'A streak needs a task approved on each day. If a whole day passes without one, it starts again. Today does not break it until the day is over.'),
  qa('I did not get a badge.', 'Badges are given when a task is approved. Check the rule under "My badges". A task sent back or a late 24-hour task starts the "in a row" count again.'),
];

export const WORK_PROBLEMS = [
  qa('The timer says my timesheet is approved.', 'An approved week is locked, so no more time can be added to it. Ask an Owner or an Admin if something is missing.'),
  qa('I do not get the Monday email.', 'Only Owners get it. Check "Weekly summary email" in Settings, that your own email is confirmed, and that email is turned on for the site.'),
  qa('I cannot move a task. It says it is waiting for another task.', 'The task has a "Waits for" list. Finish those tasks first, or open the task and remove them from the list.'),
  qa('Some tasks were not changed when I changed several at once.', 'The bar tells you which ones and why. Often you are not the creator, an assignee or the supervisor of that task, or it waits for another task.'),
  qa('My view does not show what I saved.', 'Views keep filters, not the tasks. If the tasks changed, the list changes too. Press "Reset Filters" and apply the view again.'),
];

export const SECURITY_PROBLEMS = [
  qa('The code from my app is not accepted.', 'Codes change every 30 seconds and each code works only once. Wait for a new code and try again. Check that the clock on your phone is set to automatic time.'),
  qa('I lost my phone.', 'On the code page press "I lost my phone: use a recovery code" and type one of the recovery codes you saved. Then turn two-step sign-in off and set it up again on your new phone.'),
  qa('It says two-step sign-in is not turned on for this site.', 'The person who runs the site has to switch it on first. Nothing is wrong with your account.'),
  qa('I was signed out by itself.', 'You may have signed out that device from "Your devices", or changed your password on another device. Log in again.'),
];

export const AUDIT_PROBLEMS = [
  qa('I cannot see the Activity page.', 'Only Owners and Admins can open it. Ask your Owner if you need it.'),
];

export const JOB_LABELS = {
  owner: 'Workspace Owner',
  admin: 'Admin',
  supervisor: 'Project Supervisor',
  member: 'Team Member',
  superadmin: 'SuperAdmin',
};

export const JOB_IDS = ['owner', 'admin', 'supervisor', 'member', 'superadmin'];

// Every internal link used by the guides must be one of these (checked by the test)
export const GUIDE_ROUTES = ['/', '/dashboard', '/projects', '/tasks', '/settings', '/members', '/feedback', '/reports', '/leaderboard', '/activity', '/admin', '/register', '/login', '/join', '/how-to-use'];

// Words we never want to show to non-technical readers
export const BANNED_JARGON = ['rbac', 'payload', 'webhook', 'jwt', 'socket', 'token', 'endpoint', 'json', 'middleware', 'oauth', 'mongo', 'cors', 'csrf'];
