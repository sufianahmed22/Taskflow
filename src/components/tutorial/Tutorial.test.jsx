import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within, act } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { DemoProvider, DemoScope, useDemo } from '../../context/DemoContext';
import { TourProvider, useTour } from './TourContext';
import TutorialSection from './TutorialSection';
import TutorialButton from './TutorialButton';
import RoleChooser from './RoleChooser';
import { isTutorialLocked, setTutorialLocked } from '../../utils/tutorialLock';
import { stepsForPage, pageById } from '../../content/tutorials';

const REAL_USER = { _id: 'u1', name: 'Real Person' };
const WS_OWNER = { currentWorkspace: { _id: 'w1', role: 'owner' }, members: [] };
let mockAuth;
let mockWorkspace;
vi.mock('../../context/AuthContext', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, useAuth: () => mockAuth(real) };
});
vi.mock('../../context/WorkspaceContext', async (importOriginal) => {
  const real = await importOriginal();
  return { ...real, useWorkspace: () => mockWorkspace(real) };
});

// ---------- the sample company and the pretend server ----------
const Dashboard = () => {
  const [name, setName] = React.useState('loading');
  React.useEffect(() => { api.get('/workspaces').then((r) => setName(r.data.data.workspaces[0].name)); }, []);
  return <main><h1>Dash</h1><p data-testid="ws">{name}</p></main>;
};
const Shell = ({ extra }) => (
  <MemoryRouter initialEntries={['/']}>
    <TourProvider>
      <DemoScope>
        <Routes>
          <Route path="/" element={<><TutorialSection /><DemoState />{extra}</>} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/projects/p1" element={<main><h1>Project page</h1></main>} />
        </Routes>
      </DemoScope>
    </TourProvider>
  </MemoryRouter>
);
const DemoState = () => { const d = useDemo(); return <span data-testid="state">{d.active ? `on:${d.role}` : 'off'}</span>; };
const wrap = (ui) => <DemoProvider>{ui}</DemoProvider>;

const realAdapter = api.defaults.adapter;
beforeEach(() => {
  // the real app's own requests (after a tutorial ends) must never reach a network in tests
  api.defaults.adapter = async (config) => ({ data: { success: true, data: { workspaces: [{ _id: 'real-ws', name: 'Real workspace' }], members: [], invitations: [] } }, status: 200, statusText: 'OK', headers: {}, config });
  mockAuth = () => ({ user: REAL_USER });
  mockWorkspace = () => WS_OWNER;
  setTutorialLocked(false);
  const root = document.createElement('div'); root.id = 'root'; document.body.appendChild(root);
});
afterEach(() => { api.defaults.adapter = realAdapter; setTutorialLocked(false); document.getElementById('root')?.remove(); });

describe('public tutorial section and role chooser', () => {
  it('shows the section with a button, and the chooser lists the four jobs (no SuperAdmin)', () => {
    render(wrap(<Shell />));
    expect(screen.getByRole('heading', { name: /Try TaskFlow before you sign up/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Take the tutorial' }));
    const dialog = screen.getByRole('dialog');
    const names = within(dialog).getAllByRole('button').map((b) => b.textContent);
    expect(names.some((n) => /Workspace Owner/.test(n))).toBe(true);
    expect(names.some((n) => /Admin/.test(n))).toBe(true);
    expect(names.some((n) => /Project supervisor/.test(n))).toBe(true);
    expect(names.some((n) => /Team member/.test(n))).toBe(true);
    expect(names.some((n) => /SuperAdmin|observer/i.test(n))).toBe(false);
    expect(names).toHaveLength(5); // four jobs and the close button
  });
  it('Cancel/Esc closes the chooser without starting anything', () => {
    render(wrap(<Shell />));
    fireEvent.click(screen.getByRole('button', { name: 'Take the tutorial' }));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByTestId('state')).toHaveTextContent('off');
  });
  it('the chooser calls back with the chosen role', () => {
    const onPick = vi.fn();
    render(<RoleChooser isOpen onClose={() => {}} onPick={onPick} />);
    fireEvent.click(screen.getByRole('button', { name: /Team member/ }));
    expect(onPick).toHaveBeenCalledWith('member');
  });
});

describe('the sample company is isolated from the real server', () => {
  it('choosing a role swaps in the pretend server, shows the sample workspace, never uses the network, and switches back on exit', async () => {
    const xhr = vi.spyOn(XMLHttpRequest.prototype, 'send');
    const originalAdapter = api.defaults.adapter;
    render(wrap(<Shell />));
    fireEvent.click(screen.getByRole('button', { name: 'Take the tutorial' }));
    fireEvent.click(screen.getByRole('button', { name: /Workspace Owner/ }));
    expect(await screen.findByTestId('ws', {}, { timeout: 5000 })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByTestId('ws')).toHaveTextContent('Sample Company'));
    expect(api.defaults.adapter).not.toBe(originalAdapter);
    expect(api.defaults.adapter.isDemo).toBe(true);
    expect(screen.getByTestId('demo-bar')).toHaveTextContent('sample data, nothing is saved');
    expect(xhr).not.toHaveBeenCalled();
    // the tour starts on the welcome card
    expect(await screen.findByText('Welcome to the sample company')).toBeInTheDocument();
    // leaving restores the real server connection
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Exit tutorial' }));
    await waitFor(() => expect(screen.getByTestId('state')).toHaveTextContent('off'));
    expect(api.defaults.adapter).toBe(originalAdapter);
    expect(screen.queryByTestId('demo-bar')).not.toBeInTheDocument();
    xhr.mockRestore();
  });
  it('never touches the saved workspace choice of the real session', async () => {
    localStorage.setItem('taskflow_active_workspace_id', 'real-workspace');
    render(wrap(<Shell />));
    fireEvent.click(screen.getByRole('button', { name: 'Take the tutorial' }));
    fireEvent.click(screen.getByRole('button', { name: /Team member/ }));
    await waitFor(() => expect(screen.getByTestId('ws')).toHaveTextContent('Sample Company'));
    expect(localStorage.getItem('taskflow_active_workspace_id')).toBe('real-workspace');
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Exit tutorial' }));
    await waitFor(() => expect(screen.getByTestId('state')).toHaveTextContent('off'));
    expect(localStorage.getItem('taskflow_active_workspace_id')).toBe('real-workspace');
  });
});

describe('the tour card', () => {
  const steps = [
    { target: null, title: 'First', text: 'First step text here.', route: '/' },
    { target: null, title: 'Second', text: 'Second step text here.', route: '/' },
    { target: null, title: 'Third', text: 'Third step text here.', route: '/', cta: { label: 'Create your free workspace', to: '/register' } },
  ];
  const Starter = ({ kind = 'page', onClose }) => {
    const { startTour } = useTour();
    return <button onClick={() => startTour({ kind, steps, onClose })}>go</button>;
  };
  const mountTour = (props) => render(wrap(
    <MemoryRouter><TourProvider><Starter {...props} /><Routes><Route path="*" element={<div>page</div>} /></Routes></TourProvider></MemoryRouter>
  ));

  it('walks Next and Back, counts the steps, and finishes', () => {
    const onClose = vi.fn();
    mountTour({ onClose });
    fireEvent.click(screen.getByText('go'));
    const card = screen.getByRole('dialog');
    expect(within(card).getByText('Step 1 of 3')).toBeInTheDocument();
    expect(within(card).queryByRole('button', { name: 'Back' })).not.toBeInTheDocument();
    fireEvent.click(within(card).getByRole('button', { name: 'Next' }));
    expect(within(card).getByText('Second')).toBeInTheDocument();
    fireEvent.click(within(card).getByRole('button', { name: 'Back' }));
    expect(within(card).getByText('First')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    expect(within(card).getByText('Third')).toBeInTheDocument();
    fireEvent.click(within(card).getByRole('button', { name: 'Finish' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(onClose).toHaveBeenCalledWith('finished');
  });
  it('is a labelled dialog with a polite screen-reader announcement', () => {
    mountTour({});
    fireEvent.click(screen.getByText('go'));
    const card = screen.getByRole('dialog');
    expect(card).toHaveAttribute('aria-modal', 'true');
    expect(card).toHaveAccessibleName('First');
    expect(screen.getByRole('status')).toHaveTextContent('Step 1 of 3. First');
  });
  it('Esc and the Stop button end a page tour and switch the lock off', () => {
    const onClose = vi.fn();
    mountTour({ onClose });
    fireEvent.click(screen.getByText('go'));
    expect(isTutorialLocked()).toBe(true);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(isTutorialLocked()).toBe(false);
    expect(onClose).toHaveBeenCalledWith('escape');
    fireEvent.click(screen.getByText('go'));
    expect(isTutorialLocked()).toBe(true);
    fireEvent.click(screen.getAllByRole('button', { name: /Stop tutorial/ })[0]);
    expect(isTutorialLocked()).toBe(false);
  });
  it('makes the page behind inert while it runs and clears it afterwards', () => {
    mountTour({});
    const root = document.getElementById('root');
    fireEvent.click(screen.getByText('go'));
    expect(root).toHaveAttribute('inert');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(root).not.toHaveAttribute('inert');
  });
  it('lifts the lock when the tutorial is torn down (unmount)', () => {
    const { unmount } = mountTour({});
    fireEvent.click(screen.getByText('go'));
    expect(isTutorialLocked()).toBe(true);
    unmount();
    expect(isTutorialLocked()).toBe(false);
    expect(document.getElementById('root')).not.toHaveAttribute('inert');
  });
  it('lifts the lock when the page changes under a page tour', async () => {
    let go;
    const Nav = () => { go = useNavigate(); return null; };
    render(wrap(<MemoryRouter initialEntries={['/a']}><TourProvider><Nav /><Starter /><Routes><Route path="*" element={<div>page</div>} /></Routes></TourProvider></MemoryRouter>));
    fireEvent.click(screen.getByText('go'));
    expect(isTutorialLocked()).toBe(true);
    // a tour started at /a is for /a only: moving to another page ends it (after it has arrived)
    await act(async () => { go('/b'); });
    await waitFor(() => expect(isTutorialLocked()).toBe(false));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
  it('the demo tour does not lock anything (it only runs on pretend data)', () => {
    mountTour({ kind: 'demo' });
    fireEvent.click(screen.getByText('go'));
    expect(isTutorialLocked()).toBe(false);
    fireEvent.keyDown(document, { key: 'Escape' });
  });
  it('the last step can offer a sign-up button', () => {
    mountTour({ kind: 'demo' });
    fireEvent.click(screen.getByText('go'));
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    expect(screen.getByRole('button', { name: 'Create your free workspace' })).toBeInTheDocument();
  });
  it('points at a part of the page when it is on screen, and shows a plain card when it is not', () => {
    const rectSpy = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function rect() {
      return this.id === 'here' ? { top: 100, left: 40, width: 200, height: 50, right: 240, bottom: 150 } : { top: 0, left: 0, width: 0, height: 0, right: 0, bottom: 0 };
    });
    const Two = () => {
      const { startTour } = useTour();
      return <><div id="here">target</div><button onClick={() => startTour({ steps: [{ target: '#here', title: 'On screen', text: 'Seen.', route: '/' }, { target: '#missing', title: 'Not there', text: 'Not on screen.', route: '/' }] })}>go</button></>;
    };
    render(wrap(<MemoryRouter><TourProvider><Two /></TourProvider></MemoryRouter>));
    fireEvent.click(screen.getByText('go'));
    expect(screen.getByTestId('tour-spot')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    expect(screen.queryByTestId('tour-spot')).not.toBeInTheDocument();
    expect(screen.getByText('Not there')).toBeInTheDocument();
    rectSpy.mockRestore();
  });
});

describe('the tutorial icon in the real dashboard', () => {
  const mount = () => render(wrap(<MemoryRouter initialEntries={['/tasks']}><TourProvider><TutorialButton /><Routes><Route path="*" element={<main><h1>page</h1></main>} /></Routes></TourProvider></MemoryRouter>));

  it('is there for a signed-in person and opens the page chooser with only their pages', () => {
    const WS_MEMBER = { currentWorkspace: { _id: 'w1', role: 'member' }, members: [] };
    mockWorkspace = () => WS_MEMBER;
    mount();
    fireEvent.click(screen.getByRole('button', { name: 'Tutorials' }));
    const list = within(screen.getByRole('dialog')).getAllByRole('button').map((b) => b.textContent);
    expect(list.some((t) => /Tasks/.test(t))).toBe(true);
    expect(list.some((t) => /Members/.test(t))).toBe(false);
    expect(list.some((t) => /^Activity/.test(t))).toBe(false);
    expect(within(screen.getByRole('dialog')).getByText('You are here')).toBeInTheDocument();
  });
  it('the Owner also sees Members and Activity', () => {
    mount();
    fireEvent.click(screen.getByRole('button', { name: 'Tutorials' }));
    const list = within(screen.getByRole('dialog')).getAllByRole('button').map((b) => b.textContent);
    expect(list.some((t) => /Members/.test(t))).toBe(true);
    expect(list.some((t) => /Activity/.test(t))).toBe(true);
  });
  it('the SuperAdmin gets the icon too, with only the overview page', () => {
    const SA = { user: { _id: 'sa', isSuperAdmin: true } };
    const NO_WS = { currentWorkspace: null, members: [] };
    mockAuth = () => SA;
    mockWorkspace = () => NO_WS;
    mount();
    fireEvent.click(screen.getByRole('button', { name: 'Tutorials' }));
    const list = within(screen.getByRole('dialog')).getAllByRole('button').map((b) => b.textContent).filter(Boolean);
    expect(list).toHaveLength(1);
    expect(list[0]).toMatch(/SuperAdmin overview/);
  });
  it('is not shown to someone who is signed out', () => {
    const OUT = { user: null };
    mockAuth = () => OUT;
    mount();
    expect(screen.queryByRole('button', { name: 'Tutorials' })).not.toBeInTheDocument();
  });
  it('choosing a page starts a look-only tour of it, and finishing marks it as done', async () => {
    mount();
    fireEvent.click(screen.getByRole('button', { name: 'Tutorials' }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /^Tasks/ }));
    const card = await screen.findByTestId('tour');
    expect(card).toBeInTheDocument();
    expect(isTutorialLocked()).toBe(true);
    const total = stepsForPage(pageById('tasks'), 'owner').length;
    for (let i = 0; i < total; i += 1) fireEvent.keyDown(document, { key: 'ArrowRight' });
    expect(screen.queryByTestId('tour')).not.toBeInTheDocument();
    expect(isTutorialLocked()).toBe(false);
    expect(JSON.parse(localStorage.getItem('taskflow_tutorials_done'))).toContain('tasks');
    fireEvent.click(screen.getByRole('button', { name: 'Tutorials' }));
    expect(within(screen.getByRole('dialog')).getByText('Done before')).toBeInTheDocument();
  });
  it('is hidden inside the sample company', async () => {
    render(wrap(<MemoryRouter><TourProvider><DemoScope><DemoStarter /><TutorialButton /></DemoScope></TourProvider></MemoryRouter>));
    expect(screen.getByRole('button', { name: 'Tutorials' })).toBeInTheDocument();
    fireEvent.click(screen.getByText('start-demo'));
    await waitFor(() => expect(screen.getByTestId('demo-bar')).toBeInTheDocument());
    expect(screen.queryByRole('button', { name: 'Tutorials' })).not.toBeInTheDocument();
  });
});
const DemoStarter = () => { const d = useDemo(); return <button onClick={() => d.start('owner')}>start-demo</button>; };
