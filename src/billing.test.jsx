import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

const h = vi.hoisted(() => ({
  user: { _id: 'u1', name: 'Olivia', accountType: 'owner' },
  ws: { _id: 'w1', name: 'Team', role: 'owner' },
  demo: false,
  keyProblem: null,
  stripeNull: false,
}));

vi.mock('./api/axios', () => ({ default: { get: vi.fn(), post: vi.fn(), defaults: {}, interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } } } }));
vi.mock('./context/AuthContext', () => ({ useAuth: () => ({ user: h.user }) }));
vi.mock('./context/WorkspaceContext', () => ({ useWorkspace: () => ({ currentWorkspace: h.ws }) }));
vi.mock('./context/DemoContext', () => ({ useDemo: () => ({ active: h.demo }) }));
vi.mock('./config/stripe', () => ({
  stripeKeyProblem: () => h.keyProblem,
  getStripePromise: () => Promise.resolve(h.stripeNull ? null : { fake: 'stripe' }),
}));
vi.mock('@stripe/react-stripe-js', () => ({
  EmbeddedCheckoutProvider: ({ options, children }) => <div data-testid="provider" data-secret={options.clientSecret}>{children}</div>,
  EmbeddedCheckout: () => <div data-testid="embedded-checkout">card form</div>,
}));

import api from './api/axios';
import { invalidateBilling } from './hooks/useBilling';
import PricingSection from './components/billing/PricingSection';
import TestCardsPanel from './components/billing/TestCardsPanel';
import PlanLimitWatcher, { PLAN_LIMIT_EVENT } from './components/billing/PlanLimitWatcher';
import CreateWorkspaceModal from './components/billing/CreateWorkspaceModal';
import FreePlanWelcome from './components/billing/FreePlanWelcome';
import LimitNote from './components/billing/LimitNote';
import { useWorkspaceLimits } from './hooks/useWorkspaceLimits';
import BillingCard from './components/settings/BillingCard';
import BillingCheckoutPage from './pages/BillingCheckoutPage';
import BillingSuccessPage from './pages/BillingSuccessPage';

const PLANS = { testMode: true, configured: true, source: 'stripe', plans: [
  { key: 'free', name: 'Free', priceCents: 0, limits: { workspaces: 1, activeProjects: 2, members: 5 } },
  { key: 'pro', name: 'Pro', priceCents: 900, limits: { workspaces: 3, activeProjects: 20, members: 50 } },
  { key: 'business', name: 'Business', priceCents: 3000, limits: { workspaces: 10, activeProjects: 100, members: 500 } },
] };
const CARDS = { testMode: true, hint: { expiry: 'Any date in the future, for example 12/34', cvc: 'Any 3 digits, for example 123', postcode: 'Any postcode, for example 12345' }, cards: [
  { id: 'visa', brand: 'Visa', number: '4242 4242 4242 4242', outcome: 'success', note: 'The payment works.' },
  { id: 'failslater', brand: 'Visa (fails later)', number: '4000 0000 0000 0341', outcome: 'fails-later', note: 'Saves fine, but the first charge fails.' },
] };
const ME = { testMode: true, configured: true, plan: 'free', planName: 'Free', limits: { workspaces: 1, activeProjects: 2, members: 5 }, usage: { workspacesOwned: 1 }, status: 'none', inGrace: false, canSubscribe: true, canCreateWorkspace: false };
const STATUS = { testMode: true, configured: true, plan: 'free', planName: 'Free', limits: { workspaces: 1, activeProjects: 2, members: 5 }, usage: { activeProjects: 1, people: 3 }, status: 'none', inGrace: false, cancelAtPeriodEnd: false, currentPeriodEnd: null, hasCustomer: false, isOwner: true };

const reply = (data) => Promise.resolve({ data: { success: true, data } });
const routes = ({ me = ME, status = STATUS } = {}) => {
  api.get.mockImplementation((url) => {
    if (url === '/billing/plans') return reply(PLANS);
    if (url === '/billing/test-cards') return reply(CARDS);
    if (url === '/billing/me') return reply(me);
    if (url.startsWith('/billing/status/')) return reply(status);
    return Promise.reject(new Error(`unexpected GET ${url}`));
  });
};
const wrap = (ui, url = '/') => render(<MemoryRouter initialEntries={[url]}>{ui}</MemoryRouter>);

beforeEach(() => {
  vi.clearAllMocks();
  invalidateBilling();
  localStorage.clear();
  h.user = { _id: 'u1', name: 'Olivia', accountType: 'owner' };
  h.ws = { _id: 'w1', name: 'Team', role: 'owner' };
  h.demo = false; h.keyProblem = null; h.stripeNull = false;
  routes();
});

describe('pricing', () => {
  it('shows the three plans, the workspaces line and the sandbox banner to a visitor', async () => {
    h.user = null;
    wrap(<PricingSection />);
    expect(await screen.findByText('$9')).toBeInTheDocument();
    expect(screen.getByText('$30')).toBeInTheDocument();
    expect(screen.getByText(/no real money is charged/i)).toBeInTheDocument();
    expect(screen.getByText('Up to 20 active projects')).toBeInTheDocument();
    expect(screen.getByText('Up to 3 workspaces')).toBeInTheDocument();
    expect(screen.getByText('Up to 1 workspace')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Start free' })).toHaveAttribute('href', '/register');
  });
  it('an Owner account gets a link to the checkout; the current plan is marked', async () => {
    routes({ me: { ...ME, plan: 'pro', planName: 'Pro' } });
    wrap(<PricingSection />);
    expect(await screen.findByRole('link', { name: 'Choose Business' })).toHaveAttribute('href', '/billing/checkout?plan=business');
    expect(await screen.findByText('Your plan')).toBeInTheDocument();
  });
  it('a team-member account is told to ask the Owner', async () => {
    h.user = { _id: 'u2', accountType: 'member' };
    wrap(<PricingSection />);
    expect((await screen.findAllByText(/Ask your Workspace Owner/)).length).toBe(2);
    expect(screen.queryByRole('link', { name: 'Choose Pro' })).not.toBeInTheDocument();
  });
  it('shows no buttons for the Site Owner or the SuperAdmin', async () => {
    h.user = { _id: 's', isSiteOwner: true };
    wrap(<PricingSection />);
    await screen.findByText('$9');
    expect(screen.queryByRole('link', { name: /Choose|Start/ })).not.toBeInTheDocument();
  });
});

describe('example cards', () => {
  it('lists the cards with the hint and copies a number', async () => {
    const writeText = vi.fn().mockResolvedValue();
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    wrap(<TestCardsPanel />);
    expect(await screen.findByText('4242 4242 4242 4242')).toBeInTheDocument();
    expect(screen.getByText('4000 0000 0000 0341')).toBeInTheDocument();
    expect(screen.getByText(/12\/34/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Copy Visa 4242/ }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith('4242 4242 4242 4242'));
    expect(await screen.findAllByText('Copied')).not.toHaveLength(0);
  });
  it('says so when the list cannot load, with a retry', async () => {
    api.get.mockRejectedValue(new Error('down'));
    wrap(<TestCardsPanel />);
    expect(await screen.findByRole('alert')).toHaveTextContent(/could not load the example cards/i);
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});

describe('create workspace window', () => {
  const open = (createWorkspace = vi.fn().mockResolvedValue({ success: true }), onClose = vi.fn()) => {
    wrap(<CreateWorkspaceModal isOpen onClose={onClose} createWorkspace={createWorkspace} />);
    return { createWorkspace, onClose };
  };
  it('first tells the plan and its limits, and what the bigger plans give', async () => {
    routes({ me: { ...ME, canCreateWorkspace: true, usage: { workspacesOwned: 0 } } });
    open();
    expect(await screen.findByText('Your plan: Free')).toBeInTheDocument();
    expect(screen.getByText('1 workspace, 2 active projects and 5 people in each.')).toBeInTheDocument();
    expect(screen.getByText(/Pro/, { selector: 'span' })).toBeInTheDocument();
    expect(screen.getAllByText(/3 workspaces, 20 active projects and 50 people/).length).toBeGreaterThan(0);
    expect(screen.getByText(/no real money is charged/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'See plans' })).toHaveAttribute('href', '/pricing');
  });
  it('"Continue with Free" creates the workspace', async () => {
    routes({ me: { ...ME, canCreateWorkspace: true, usage: { workspacesOwned: 0 } } });
    const { createWorkspace, onClose } = open();
    fireEvent.change(await screen.findByLabelText(/Workspace Name/), { target: { value: 'My team' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continue with Free' }));
    await waitFor(() => expect(createWorkspace).toHaveBeenCalledWith('My team', ''));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });
  it('at the limit it shows the offer instead of the form, with a link to each bigger plan', async () => {
    open();
    expect(await screen.findByText('You have reached your workspace limit')).toBeInTheDocument();
    expect(screen.getByText(/Your Free plan allows 1 workspace\./)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Choose Pro' })).toHaveAttribute('href', '/billing/checkout?plan=pro');
    expect(screen.getByRole('link', { name: 'Choose Business' })).toHaveAttribute('href', '/billing/checkout?plan=business');
    expect(screen.queryByLabelText(/Workspace Name/)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Continue with Free' })).not.toBeInTheDocument();
  });
  it('shows the server message when the server refuses', async () => {
    routes({ me: { ...ME, canCreateWorkspace: true, usage: { workspacesOwned: 0 } } });
    open(vi.fn().mockResolvedValue({ success: false, message: 'Workspace limit reached: the Free plan allows 1 workspace.' }));
    fireEvent.change(await screen.findByLabelText(/Workspace Name/), { target: { value: 'Another' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continue with Free' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Workspace limit reached/);
  });
  it('is look-only in the tutorial: no billing calls', async () => {
    h.demo = true;
    open();
    expect(await screen.findByText(/look-only/)).toBeInTheDocument();
    expect(api.get).not.toHaveBeenCalledWith('/billing/me');
  });
});

describe('welcome card', () => {
  it('shows once for an Owner on the Free plan, then stays closed', async () => {
    routes({ me: { ...ME, canCreateWorkspace: true } });
    const { unmount } = wrap(<FreePlanWelcome />);
    expect(await screen.findByText('You are on the Free plan')).toBeInTheDocument();
    expect(screen.getByText(/1 workspace, 2 active projects and 5 people/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByText('You are on the Free plan')).not.toBeInTheDocument();
    unmount();
    wrap(<FreePlanWelcome />);
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.queryByText('You are on the Free plan')).not.toBeInTheDocument();
  });
  it('does not show on a paid plan, for a team member, or in the tutorial', async () => {
    routes({ me: { ...ME, plan: 'pro', planName: 'Pro' } });
    const { unmount } = wrap(<FreePlanWelcome />);
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.queryByText('You are on the Free plan')).not.toBeInTheDocument();
    unmount();
    h.user = { _id: 'u2', accountType: 'member' };
    wrap(<FreePlanWelcome />);
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.queryByText('You are on the Free plan')).not.toBeInTheDocument();
  });
});

describe('limits in a workspace', () => {
  const Probe = () => {
    const l = useWorkspaceLimits('w1');
    return <p data-testid="probe">{l.known ? `${l.maxProjects}/${l.maxPeople}/${l.people}` : 'unknown'}</p>;
  };
  it('reads the limits of the current workspace from the server', async () => {
    wrap(<Probe />);
    await waitFor(() => expect(screen.getByTestId('probe')).toHaveTextContent('2/5/3'));
  });
  it('stays "unknown" in the tutorial (no billing call)', async () => {
    h.demo = true;
    wrap(<Probe />);
    expect(screen.getByTestId('probe')).toHaveTextContent('unknown');
    expect(api.get).not.toHaveBeenCalled();
  });
  it('the note shows "See plans" only when the limit is reached', () => {
    const { rerender } = wrap(<LimitNote text="1 of 2 active projects used" full={false} />);
    expect(screen.queryByRole('link', { name: 'See plans' })).not.toBeInTheDocument();
    rerender(<MemoryRouter><LimitNote text="2 of 2 active projects used" full /></MemoryRouter>);
    expect(screen.getByText(/2 of 2 active projects used/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'See plans' })).toHaveAttribute('href', '/pricing');
  });
});

describe('checkout page', () => {
  const page = (q = '?plan=pro') => wrap(<Routes><Route path="/billing/checkout" element={<BillingCheckoutPage />} /></Routes>, `/billing/checkout${q}`);

  it('asks the server for a session (the plan only) and shows the card form beside the example cards', async () => {
    api.post.mockResolvedValue({ data: { data: { mode: 'embedded', clientSecret: 'cs_test_abc' } } });
    page();
    expect(await screen.findByTestId('embedded-checkout')).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledWith('/billing/checkout', { plan: 'pro' });
    expect(screen.getByTestId('provider')).toHaveAttribute('data-secret', 'cs_test_abc');
    expect(await screen.findByText('Example cards you can use')).toBeInTheDocument();
    expect(screen.getAllByText(/no real money is charged/i).length).toBeGreaterThan(0);
  });
  it('turns checkout off when the Stripe key is missing or is not a test key', async () => {
    h.keyProblem = 'missing';
    page();
    expect(await screen.findByRole('alert')).toHaveTextContent(/VITE_STRIPE_PUBLISHABLE_KEY/);
    expect(api.post).not.toHaveBeenCalled();
  });
  it('refuses a key that is not a test key', async () => {
    h.keyProblem = 'not-test';
    page();
    expect(await screen.findByRole('alert')).toHaveTextContent(/TEST key/);
    expect(api.post).not.toHaveBeenCalled();
  });
  it('a team-member account cannot pay', async () => {
    h.user = { _id: 'u2', accountType: 'member' };
    page();
    expect(await screen.findByRole('alert')).toHaveTextContent(/Only the Workspace Owner/);
    expect(api.post).not.toHaveBeenCalled();
  });
  it('when Stripe cannot load: message, retry, and the hosted page as a fallback', async () => {
    h.stripeNull = true;
    const assign = vi.fn();
    Object.defineProperty(window, 'location', { value: { ...window.location, assign }, configurable: true });
    page();
    expect(await screen.findByRole('alert')).toHaveTextContent(/card form could not load/i);
    api.post.mockResolvedValue({ data: { data: { mode: 'hosted', url: 'https://checkout.stripe.test/x' } } });
    fireEvent.click(screen.getByRole('button', { name: /Stripe's own page/ }));
    await waitFor(() => expect(assign).toHaveBeenCalledWith('https://checkout.stripe.test/x'));
    expect(api.post).toHaveBeenCalledWith('/billing/checkout', { plan: 'pro', ui: 'hosted' });
  });
  it('shows a friendly message when the person is already subscribed', async () => {
    api.post.mockRejectedValue({ response: { status: 409, data: { message: 'You already have a subscription. Use "Manage plan" to change it.' } } });
    page();
    expect(await screen.findByRole('alert')).toHaveTextContent(/You already have a plan/);
  });
});

describe('Settings billing card', () => {
  it('Free owner: sees usage, workspaces owned and "See plans"', async () => {
    wrap(<BillingCard />);
    expect(await screen.findByText('Free')).toBeInTheDocument();
    expect(screen.getByText('1 / 2')).toBeInTheDocument();
    expect(screen.getByText('3 / 5')).toBeInTheDocument();
    expect(await screen.findByText('Workspaces you own')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'See plans' })).toHaveAttribute('href', '/pricing');
  });
  it('paid owner: "Manage plan" opens the portal', async () => {
    routes({ status: { ...STATUS, plan: 'pro', planName: 'Pro', hasCustomer: true, status: 'active', currentPeriodEnd: '2026-12-01T00:00:00Z' }, me: { ...ME, plan: 'pro', planName: 'Pro', limits: PLANS.plans[1].limits, usage: { workspacesOwned: 2 } } });
    const assign = vi.fn();
    Object.defineProperty(window, 'location', { value: { ...window.location, assign }, configurable: true });
    api.post.mockResolvedValue({ data: { data: { url: 'https://billing.stripe.test/p' } } });
    wrap(<BillingCard />);
    fireEvent.click(await screen.findByRole('button', { name: 'Manage plan' }));
    await waitFor(() => expect(assign).toHaveBeenCalledWith('https://billing.stripe.test/p'));
    expect(api.post).toHaveBeenCalledWith('/billing/portal', {});
    expect(screen.getByText(/Renews on/)).toBeInTheDocument();
    expect(await screen.findByText('2 / 3')).toBeInTheDocument();
  });
  it('member or admin: sees the Owner\'s plan, read-only, no buttons', async () => {
    routes({ status: { ...STATUS, plan: 'pro', planName: 'Pro', isOwner: false, hasCustomer: false } });
    h.user = { _id: 'u2', accountType: 'member' };
    wrap(<BillingCard />);
    expect(await screen.findByText(/This workspace is on the Owner's/)).toBeInTheDocument();
    expect(screen.getByText(/Only the Workspace Owner can change the plan/)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'See plans' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Manage plan' })).not.toBeInTheDocument();
    expect(api.get).not.toHaveBeenCalledWith('/billing/me');
  });
  it('warns after a failed payment and about a plan that is ending', async () => {
    routes({ status: { ...STATUS, plan: 'pro', planName: 'Pro', hasCustomer: true, status: 'past_due', inGrace: true, cancelAtPeriodEnd: true, currentPeriodEnd: '2026-12-01T00:00:00Z' } });
    wrap(<BillingCard />);
    expect(await screen.findByRole('alert')).toHaveTextContent(/last payment did not go through/);
    expect(screen.getByText(/The plan ends on/)).toBeInTheDocument();
  });
  it('is look-only in the tutorial and absent for platform accounts', async () => {
    h.demo = true;
    const { unmount } = wrap(<BillingCard />);
    expect(await screen.findByText(/look-only/)).toBeInTheDocument();
    expect(api.get).not.toHaveBeenCalled();
    unmount();
    h.demo = false; h.user = { isSuperAdmin: true };
    const { container } = wrap(<BillingCard />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('success page', () => {
  const page = () => wrap(<Routes><Route path="/billing/success" element={<BillingSuccessPage />} /></Routes>, '/billing/success?session_id=cs_test_123456');
  it('asks the server to check with Stripe, then shows the plan', async () => {
    api.post.mockResolvedValue({ data: { data: { plan: 'pro', planName: 'Pro', status: 'active' } } });
    page();
    expect(await screen.findByText(/now on the Pro plan/)).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledWith('/billing/sync', { sessionId: 'cs_test_123456' });
  });
  it('can try again after a failure', async () => {
    api.post.mockRejectedValueOnce({ response: { status: 500, data: { message: 'x' } } });
    page();
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    api.post.mockResolvedValue({ data: { data: { plan: 'business', planName: 'Business', status: 'active' } } });
    fireEvent.click(screen.getByRole('button', { name: 'Check again' }));
    expect(await screen.findByText(/now on the Business plan/)).toBeInTheDocument();
  });
  it('does not claim success while Stripe has not confirmed', async () => {
    api.post.mockResolvedValue({ data: { data: { plan: 'free', planName: 'Free', status: 'none' } } });
    page();
    expect(await screen.findByText(/has not confirmed the payment yet/)).toBeInTheDocument();
  });
});

describe('plan limit notice', () => {
  it('shows the server message with a "See plans" link when a limit is hit', async () => {
    wrap(<PlanLimitWatcher />);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    act(() => { window.dispatchEvent(new CustomEvent(PLAN_LIMIT_EVENT, { detail: { message: 'Workspace limit reached: the Free plan allows 1 workspace.' } })); });
    expect(await screen.findByRole('alert')).toHaveTextContent(/Free plan allows 1 workspace/);
    expect(screen.getByRole('link', { name: 'See plans' })).toHaveAttribute('href', '/pricing');
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
