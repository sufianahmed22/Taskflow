import { step } from './shared.js';

export const everyone = {
  id: 'everyone',
  title: 'Getting started (everyone)',
  summary: 'Create your account, find your way around and learn the basics in a few minutes.',
  steps: [
    step('Open the website and click "Create Account"', 'Choose "Workspace Owner" if you will set up a team, or "Team Member / User" if someone will invite you.', 'You land on the Dashboard.', '/register'),
    step('Or sign in with Google', 'On the Register or Log in page use the Google button.', 'You are logged in without typing a password.', '/login'),
    step('Look at the menu on the left', 'The menu has Dashboard, Projects, Tasks and Settings. On a phone, tap the menu button at the top.', 'You know where everything is.', '/dashboard'),
    step('Pick your workspace', 'Use "Current Workspace" at the top of the menu to switch between workspaces.', "All pages now show that team's work.", '/dashboard'),
    step('Open the bell icon', 'The bell shows new messages: tasks given to you, comments and status changes. Click "Mark all" to clear them.', 'You see what changed since your last visit.', '/dashboard'),
    step('Choose your emails', 'Open Settings and find the "Emails" card. For each kind of news pick "Right away", "Once a day" or "Never".', 'You only get the emails you want. The bell always stays on.', '/settings'),
    step('Open "Tasks"', 'Switch between Board, List and Calendar at the top.', 'You see all the work in your workspace.', '/tasks'),
  ],
};
