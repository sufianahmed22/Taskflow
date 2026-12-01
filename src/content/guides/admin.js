import { step, task, qa, word, RULES } from './shared.js';

export const admin = {
  id: 'admin',
  title: 'Admin',
  summary: "You are the Owner's right hand. You manage people, projects and tasks, and you can approve work, but you cannot make Owners or delete things for good.",
  who: 'An Owner made you an Admin. You help run the workspace day to day.',
  steps: [
    step('Open Projects', 'Look at the project cards and who supervises each.', 'You know what is running.', '/projects'),
    step('Open Tasks and click "Assigned to Me"', 'This filter shows only your own tasks.', 'You see your own work first.', '/tasks'),
    step('Invite a teammate', 'Members -> "Invite member" -> type the email -> "Send invite".', 'They get an invitation they must accept. They join as a Member. Only the Owner can invite an Admin.', '/members'),
    step('Create a project if needed', 'Projects -> "New Project".', 'A new project appears (the limit is 2 active projects).', '/projects'),
    step('Set a project supervisor', 'Open the project -> "Project Team & Supervisor" tab.', 'That person will check the finished work.', '/projects'),
    step('Check "Waiting for review" work', 'On the Tasks board look at the Waiting for review column.', 'You can approve work that waits too long, if it is not assigned to you.', '/tasks'),
  ],
  tasks: [
    task('admin-tutorial', 'Take a tutorial of a page', [
      'Look for the small "Tutorials" button (a cap icon) at the top of the page, next to the bell.',
      'Press it and pick the page you want to learn about. Only pages your job can open are in the list.',
      'A short tour opens on the real page. It is look-only: buttons are switched off, so nothing can change while you learn.',
      'Press "Stop tutorial" or Esc at any time. Pages you finished get a tick next to them.',
    ]),
    task('admin-invite', 'Invite someone', [
      'Open "Members" in the menu and click "Invite member".',
      'Type the email. People you invite join as Members. Only the Owner can invite an Admin, and nobody can be invited as Owner.',
      'Click "Send invite". You can also copy the invite link on the same page and send it yourself. They must accept it themselves.',
    ]),
    task('admin-activity', 'See who did what', [
      'Open "Activity" in the menu. Only Owners and Admins see it.',
      'Pick a person, a project, a kind of change or two dates, then press "Show".',
      'Press "Download as CSV file" to open the same list in a spreadsheet.',
    ]),
    task('admin-timesheets', 'Approve timesheets and check workload', [
      'Open "Reports". In "Timesheets to check" you see weeks that people sent in.',
      'Press "Approve", or write a note and press "Send back". You cannot answer your own week (only the Owner can).',
      'The "Workload" box shows how many open tasks each person has. People over the limit are marked "Over the limit" in words.',
    ]),
    task('admin-roles', "Change a member's role", [
      'Open "Members" in the menu and find the person.',
      'In the "Role" column you can set a person to Member.',
      "You cannot make anyone an Admin or Owner (ask the Owner for that), and you cannot change an Owner's role.",
    ]),
    task('admin-project-team', 'Add people to a project', [
      'Open the project from Projects and open the tab "Project Team & Supervisor".',
      'Under "Project team" click "Add team members".',
      'Tick the people you want. Only people who are already in the workspace are listed. To add someone new, invite them to the workspace first.',
      'Click "Add". Each person gets a message in the bell. To take someone off, click the bin button on their row and confirm. Their tasks stay as they are.',
      'The Owner and the project supervisor can do this too.',
    ]),
    task('admin-new-task', 'Create a task from the project page', [
      'Open the project from Projects.',
      'Click "New task" at the top of the task list.',
      'Type the title. The project is already chosen for you. People on this project are listed first, then the rest of the workspace.',
      'Click "Create Task". It appears in the project list at once, and everyone on the project sees it.',
      'Only the Owner, Admins and the supervisor of this project can add tasks. Team members work on the tasks they are given.',
    ]),
    task('admin-progress', 'Start and complete a project', [
      'Open the project. The status at the top says "Not started", "In progress" or "Completed".',
      'People on the project team press "Start project" when they begin. Tasks can still be added later.',
      'When every task is done, the team, the supervisor, an Admin or the Owner can press "Complete project". It stays disabled, with a reason, while tasks are open or there are no tasks.',
      'If a new task is added to a completed project, or a finished task is moved back, the project goes back to "In progress" by itself and the supervisor is told.',
    ]),
    task('admin-project', 'Create or edit a project', [
      'Projects -> "New Project" to create, or "Edit Details" in the card menu to change one.',
      'Pick a supervisor from your workspace members.',
      'You cannot archive, restore or delete projects - ask the Owner.',
    ]),
    task('admin-task', 'Create and assign a task', [
      'Tasks -> "New Task".',
      'Write a "Task Title", add a due date and tick people under "Assign Team Members".',
      'Click "Create Task". Each assigned person gets a notification.',
    ]),
    task('admin-done', 'Close a task yourself', [
      'Open the task.',
      'Change "Workflow Status" to Done, or drag the card to Done.',
      'Use this for small things. For real deliverables use the review steps so that points are awarded.',
    ]),
    task('admin-review', 'Approve or reject work', [
      'Open a task that shows it is waiting for review.',
      'Approve it, or click "Reject" and write what must be fixed (a note is required).',
      'You cannot approve a task that is assigned to you.',
    ]),
    task('admin-problem', 'Help with a problem flag', [
      'Open the task that shows "Task Blocker Reported".',
      'Write your answer under "Supervisor Guidance & Solution" and click "Send Guidance to Team Member".',
      'Only the project supervisor can send the problem on to the Owner.',
    ]),
  ],
  can: [
    'Invite people and add them as Member or Admin; change roles of Members and Admins.',
    'Create and edit projects, and choose project supervisors.',
    'Create, edit, move and delete tasks; mark tasks Done.',
    'Approve and reject work in review, and answer problem flags.',
  ],
  cannot: [
    "Make someone an Owner, or change an Owner's role.",
    'Remove other members from the workspace (only the Owner can).',
    'Archive, restore or permanently delete projects, or delete the workspace.',
    'Approve a task that is assigned to you.',
  ],
  rules: [RULES.projectLimit.text, RULES.approvalPoints.text, RULES.inviteDays.text],
  routine: [
    'Open the Dashboard and the bell first thing.',
    'Look at "Waiting for review" and clear anything that has waited.',
    'Check overdue tasks and 24-hour tasks.',
    'Keep the Members table correct when people join or change jobs.',
  ],
  problems: [
    qa('I get "Only a Workspace Owner can grant the Owner role".', 'Admins cannot create Owners. Ask an Owner to do it.'),
    qa('I cannot remove a person.', 'Only the Owner can remove members. Ask the Owner.'),
    qa('I cannot archive a project.', 'Archiving is for the Owner only.'),
    qa('I cannot approve my own task.', 'That is on purpose, so that someone else always checks your work. Ask the project supervisor or the Owner.'),
    qa('The "Project limit reached" message appears.', 'There are already 2 active projects. Ask the Owner to archive one.'),
    qa('I invited someone and they say nothing happened.', 'They must open the invite link and click "Accept & Join Workspace".'),
    qa('Why did a task go back to In Progress?', 'Someone rejected it. Open the task and read the revision note at the top.'),
    qa('Can I see the invitation list?', 'Yes. Owners and Admins can see people waiting to join on the Members page. Others cannot.'),
  ],
  words: [
    word('Admin', 'A person who can manage people, projects and tasks, but who cannot create Owners.'),
    word('Pending invitation', 'An invite that was sent but not accepted yet.'),
  ],
};
