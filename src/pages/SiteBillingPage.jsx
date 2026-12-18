import React from 'react';
import SEO from '../components/common/SEO';
import { SITE_DASH_TEXT as T } from '../content/labels';
import SandboxBanner from '../components/billing/SandboxBanner';
import { useSiteData, PageHeader, DataState, Card, Stat, Table, Pill, when } from '../components/site/siteKit';

const money = (c) => `$${(c / 100).toFixed(0)}`;
const GOOD = ['active', 'trialing'];

export default function SiteBillingPage() {
  const { data, error, loading, reload } = useSiteData('/site/billing');
  return (
    <div className="space-y-6" data-testid="site-billing">
      <SEO title={`${T.billTitle} | TaskFlow`} description={T.billIntro} />
      <PageHeader title={T.billTitle} intro={T.billIntro} />
      <SandboxBanner />
      <DataState loading={loading} error={error} data={data} onRetry={reload}>
        {data && (
          <>
            <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {data.plans.byPlan.map((p) => <Stat key={p.plan} label={p.name} value={p.count} />)}
              <Stat label={T.monthlyEstimate} value={money(data.plans.testModeMonthlyCents)} />
              <Stat label={T.failedPayments} value={data.plans.failedPayments} />
            </dl>
            <Card title={T.subsTitle}>
              {data.subscriptions.length === 0 ? <p className="text-sm text-slate-600 dark:text-slate-300">{T.subsNone}</p> : (
                <Table caption={T.subsTitle} head={[T.ref, T.plan, T.status, T.renews]}
                  rows={data.subscriptions.map((s) => [`#${s.ref}`, s.plan, <Pill key="p" ok={GOOD.includes(s.status)}>{s.status}</Pill>, `${when(s.renews)}${s.cancelsAtPeriodEnd ? ` (${T.cancelsAtEnd})` : ''}`])} />
              )}
            </Card>
            <Card title={T.eventsTitle}>
              {data.events.length === 0 ? <p className="text-sm text-slate-600 dark:text-slate-300">{T.eventsNone}</p> : (
                <Table caption={T.eventsTitle} head={[T.eventType, T.received]} rows={data.events.map((e) => [e.type, when(e.at)])} />
              )}
            </Card>
            <p className="text-xs text-slate-500 dark:text-slate-400">{data.note}</p>
          </>
        )}
      </DataState>
    </div>
  );
}
