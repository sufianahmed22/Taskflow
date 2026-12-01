import { describe, it, expect } from 'vitest';
import { TUTORIAL_PAGES, pagesForRole, pageForPath, stepsForPage, demoSteps, pageById } from './tutorials';

describe('tutorial content', () => {
  it('every page has steps with a title and plain text', () => {
    for (const page of TUTORIAL_PAGES) {
      expect(page.steps.length).toBeGreaterThan(0);
      for (const role of page.roles) {
        for (const s of stepsForPage(page, role, { siteId: 'p1' })) {
          expect(s.title).toBeTruthy();
          expect(typeof s.text).toBe('string');
          expect(s.text.length).toBeGreaterThan(10);
        }
      }
    }
  });
  it('each role only gets its own pages', () => {
    const ids = (r) => pagesForRole(r).map((p) => p.id);
    expect(ids('member')).not.toContain('members');
    expect(ids('member')).not.toContain('activity');
    expect(ids('supervisor')).not.toContain('members');
    expect(ids('admin')).toEqual(expect.arrayContaining(['members', 'activity', 'tasks', 'project']));
    expect(ids('owner')).toEqual(expect.arrayContaining(['members', 'activity', 'settings']));
    expect(ids('superadmin')).toEqual(['admin']);
  });
  it('steps follow the role: team members hear nothing about adding tasks or inviting', () => {
    const member = demoSteps('member', { siteId: 'p1' });
    const text = member.map((s) => `${s.title} ${s.text}`).join(' ');
    expect(member.some((s) => s.title === 'Add a task')).toBe(false);
    expect(member.some((s) => s.title === 'Invite people')).toBe(false);
    expect(text).not.toMatch(/Members page|Invite someone/i);
    const owner = demoSteps('owner', { siteId: 'p1' });
    expect(owner.some((s) => s.title === 'Add a task')).toBe(true);
    expect(owner.some((s) => s.title === 'Invite people')).toBe(true);
  });
  it('picks the text for the role', () => {
    const dash = pageById('dashboard');
    const owner = stepsForPage(dash, 'owner').find((s) => s.title === 'Numbers at a glance').text;
    const member = stepsForPage(dash, 'member').find((s) => s.title === 'Numbers at a glance').text;
    expect(owner).toMatch(/projects and tasks/);
    expect(member).toMatch(/your own tasks/);
  });
  it('the demo tour starts and ends with a card and ends with a sign-up button', () => {
    const steps = demoSteps('owner', { siteId: 'p1' });
    expect(steps[0].target).toBeNull();
    const last = steps[steps.length - 1];
    expect(last.target).toBeNull();
    expect(last.cta.to).toBe('/register');
    expect(steps.some((s) => s.route === '/projects/p1')).toBe(true);
    expect(steps.every((s) => s.route)).toBe(true);
  });
  it('finds the tutorial that fits the address', () => {
    expect(pageForPath('/projects', 'owner').id).toBe('projects');
    expect(pageForPath('/projects/abc', 'owner').id).toBe('project');
    expect(pageForPath('/tasks', 'member').id).toBe('tasks');
    expect(pageForPath('/members', 'member')).toBeUndefined();
    expect(pageForPath('/admin', 'superadmin').id).toBe('admin');
  });
});
