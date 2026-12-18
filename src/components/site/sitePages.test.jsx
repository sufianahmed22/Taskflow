import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import api from '../../api/axios';
import { ThemeProvider } from '../../context/ThemeContext';
import { ConfirmProvider } from '../ui/ConfirmDialog';
import SiteDashboardPage from '../../pages/SiteDashboardPage';
import SiteSeoPage from '../../pages/SiteSeoPage';
import SiteHealthPage from '../../pages/SiteHealthPage';
import SiteBillingPage from '../../pages/SiteBillingPage';
import SitePerformancePage from '../../pages/SitePerformancePage';

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }) => <div>{children}</div>, LineChart: () => null, Line: () => null,
  XAxis: () => null, YAxis: () => null, Tooltip: () => null, CartesianGrid: () => null, Legend: () => null,
}));
vi.mock('../../api/axios', () => ({ default: { get: vi.fn(), delete: vi.fn() } }));
vi.mock('../../hooks/useBilling', () => ({ usePlans: () => ({ data: null }), invalidateBilling: vi.fn() }));
vi.mock('../billing/SandboxBanner', () => ({ default: () => <p>sandbox</p> }));

const wrap = (ui) => render(<ThemeProvider><MemoryRouter><ConfirmProvider>{ui}</ConfirmProvider></MemoryRouter></ThemeProvider>);
const ok = (data) => api.get.mockResolvedValue({ data: { data } });

const dashboard = {
  generatedAt: '2026-12-18T10:00:00Z',
  plans: { byPlan: [{ plan: 'free', name: 'Free', count: 4, priceCents: 0 }, { plan: 'pro', name: 'Pro', count: 2, priceCents: 900 }], testModeMonthlyCents: 1800, newThisMonth: 1, cancelledThisMonth: 0, failedPayments: 0 },
  api: { ok: true, uptimeSeconds: 7200 }, database: { ok: true, label: 'Connected', pingMs: 4 },
  jobs: [], email: { sent7d: 3, failed7d: 0, mode: 'smtp' }, storage: { files: 2, bytes: 2048 }, pushSubscriptions: 1,
  security: { failedLogins24h: 5, rateLimitHits24h: 0 },
  visitors: { today: { views: 10, visitors: 6 }, week: { views: 50, visitors: 30 } },
  attention: ['The setting STRIPE_WEBHOOK_SECRET is not set.'], countersNote: 'Counters start at zero.',
};

beforeEach(() => api.get.mockReset());

describe('Site Owner pages: loading, error and data states', () => {
  it('dashboard shows loading, then the numbers and what needs attention', async () => {
    ok(dashboard);
    wrap(<SiteDashboardPage />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    expect(await screen.findByText('The setting STRIPE_WEBHOOK_SECRET is not set.')).toBeInTheDocument();
    expect(screen.getByText('$18')).toBeInTheDocument();
    expect(screen.getByText('Connected (4 ms)')).toBeInTheDocument();
  });

  it('shows a Retry button when loading fails, and recovers', async () => {
    api.get.mockRejectedValueOnce(new Error('network')).mockResolvedValue({ data: { data: dashboard } });
    wrap(<SiteDashboardPage />);
    const alert = await screen.findByRole('alert');
    fireEvent.click(alert.querySelector('button'));
    expect(await screen.findByText('Website dashboard')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText('$18')).toBeInTheDocument());
  });

  it('SEO page: says so when no site address is set, and lists page problems otherwise', async () => {
    ok({ configured: false, base: '', pages: [], notes: [], arrivals: { engines: [], landing: [] }, links: { searchConsole: 'https://a.test', richResults: 'https://b.test' } });
    const first = wrap(<SiteSeoPage />);
    expect(await screen.findByText(/No site address is set/)).toBeInTheDocument();
    first.unmount();
    ok({
      configured: true, base: 'https://x.test', checkedAt: '2026-12-18T10:00:00Z', notes: [],
      pages: [{ path: '/pricing', reachable: true, status: 200, title: 'T', description: '', canonical: '', robots: '', ogImage: '', hasJsonLd: false, problems: ['There is no description.'] }],
      sitemap: { reachable: true, urls: ['https://x.test/'] }, robots: { reachable: true, blocksEverything: false },
      arrivals: { engines: [], landing: [] }, links: { searchConsole: 'https://a.test', richResults: 'https://b.test' },
    });
    wrap(<SiteSeoPage />);
    expect(await screen.findByText('There is no description.')).toBeInTheDocument();
    expect(screen.getByText('No visits from search engines have been counted yet.')).toBeInTheDocument();
  });

  it('health page shows setting names with Set / Not set and never a value', async () => {
    ok({ environment: 'production', node: 'v22', database: { ok: true, label: 'Connected' }, warnings: [], settings: [
      { label: 'Login secret', name: 'JWT_SECRET', set: true, note: '' },
      { label: 'Stripe webhook secret', name: 'STRIPE_WEBHOOK_SECRET', set: false, note: '' },
    ] });
    wrap(<SiteHealthPage />);
    expect(await screen.findByText('JWT_SECRET')).toBeInTheDocument();
    expect(screen.getByText('Not set')).toBeInTheDocument();
    expect(screen.getByText('No warnings since the server started.')).toBeInTheDocument();
  });

  it('billing page is read-only and shows the empty states', async () => {
    ok({ plans: { byPlan: [{ plan: 'free', name: 'Free', count: 1 }], testModeMonthlyCents: 0, failedPayments: 0 }, subscriptions: [], events: [], note: 'n' });
    wrap(<SiteBillingPage />);
    expect(await screen.findByText('No paid subscriptions yet.')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('performance page shows the empty loading-scores message', async () => {
    ok({ api: { calls: 0, errors5xx: 0, p50Ms: 0, p95Ms: 0, slowest: [] }, note: 'n', vitals: [], server: { node: 'v22', startedAt: '2026-12-18T10:00:00Z' }, tools: { pageSpeed: 'https://pagespeed.web.dev/analysis?url=https%3A%2F%2Fx.test' } });
    wrap(<SitePerformancePage />);
    expect(await screen.findByText(/No loading scores have been collected yet/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /PageSpeed/ })).toHaveAttribute('rel', expect.stringContaining('noopener'));
  });
});
