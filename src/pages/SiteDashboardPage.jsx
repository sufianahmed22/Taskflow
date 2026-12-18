import React from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/common/SEO';
import { SITE_DASH_TEXT as T } from '../content/labels';
import { useSiteData, PageHeader, DataState, Card, Stat, Pill, btn, when, bytes, duration } from '../components/site/siteKit';

const money = (cents) => `$${(cents / 100).toFixed(0)}`;

// The Site Owner's front page: how the website itself is doing (people and workspaces live on the SuperAdmin page)
export default function SiteDashboardPage() {
  const { data, error, loading, reload } = useSiteData('/site/dashboard');
  return (
    <div className="space-y-6" data-testid="site-dashboard">
      <SEO title={`${T.dashTitle} | TaskFlow`} description={T.dashIntro} />
      <PageHeader title={T.dashTitle} intro={T.dashIntro}>
        {data && <span className="text-xs text-slate-500 dark:text-slate-400">{T.updated} {when(data.generatedAt)}</span>}
        <button type="button" onClick={reload} className={`${btn} border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900`}>{T.retry}</button>
      </PageHeader>
      <DataState loading={loading} error={error} data={data} onRetry={reload}>
        {data && (
          <>
            <Card title={T.attentionTitle}>
              {data.attention.length === 0 ? (
                <p className="text-sm text-emerald-700 dark:text-emerald-300">{T.attentionNone}</p>
              ) : (
                <ul className="space-y-1.5 text-sm text-amber-800 dark:text-amber-200 list-disc pl-5">
                  {data.attention.map((a) => <li key={a}>{a}</li>)}
                </ul>
              )}
            </Card>

            <section aria-label={T.visitorsTitle} className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">{T.visitorsTitle}</h2>
                <Link to="/site/visitors" className="text-xs font-bold text-indigo-700 dark:text-indigo-300 underline min-h-[44px] inline-flex items-center">{T.seeVisitors}</Link>
              </div>
              <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <Stat label={`${T.today}: ${T.visitorsWord}`} value={data.visitors.today.visitors} />
                <Stat label={`${T.today}: ${T.viewsWord}`} value={data.visitors.today.views} />
                <Stat label={`${T.last7}: ${T.visitorsWord}`} value={data.visitors.week.visitors} />
                <Stat label={`${T.last7}: ${T.viewsWord}`} value={data.visitors.week.views} />
              </dl>
            </section>

            <section aria-label={T.plansTitle} className="space-y-3">
              <h2 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">{T.plansTitle}</h2>
              <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {data.plans.byPlan.map((p) => <Stat key={p.plan} label={p.name} value={p.count} hint={p.priceCents ? `${money(p.priceCents)}/mo` : undefined} />)}
              </dl>
              <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <Stat label={T.monthlyEstimate} value={money(data.plans.testModeMonthlyCents)} />
                <Stat label={T.newThisMonth} value={data.plans.newThisMonth} />
                <Stat label={T.cancelledThisMonth} value={data.plans.cancelledThisMonth} />
                <Stat label={T.failedPayments} value={data.plans.failedPayments} />
              </dl>
              <p className="text-xs text-slate-500 dark:text-slate-400">{T.plansNote}</p>
            </section>

            <div className="grid gap-4 md:grid-cols-2">
              <Card title={T.systemTitle}>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between gap-3"><dt>{T.api}</dt><dd><Pill ok={data.api.ok}>{T.apiOk}</Pill></dd></div>
                  <div className="flex justify-between gap-3"><dt>{T.uptime}</dt><dd className="font-semibold">{duration(data.api.uptimeSeconds)}</dd></div>
                  <div className="flex justify-between gap-3"><dt>{T.database}</dt><dd><Pill ok={data.database.ok}>{data.database.label}{data.database.pingMs != null ? ` (${data.database.pingMs} ms)` : ''}</Pill></dd></div>
                </dl>
              </Card>
              <Card title={T.jobsTitle}>
                {data.jobs.length === 0 ? <p className="text-sm text-slate-600 dark:text-slate-300">{T.jobsNone}</p> : (
                  <ul className="space-y-2 text-sm">
                    {data.jobs.map((j) => (
                      <li key={j.name} className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold">{j.name}</span>
                        <span className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">{T.lastRun}: {when(j.lastRunAt)} <Pill ok={j.lastOk}>{j.lastOk ? T.jobOk : T.jobFailed}</Pill></span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
              <Card title={T.emailTitle}>
                <dl className="grid grid-cols-3 gap-3 text-sm">
                  <div><dt className="text-xs text-slate-600 dark:text-slate-300">{T.emailSent}</dt><dd className="text-xl font-extrabold">{data.email.sent7d}</dd></div>
                  <div><dt className="text-xs text-slate-600 dark:text-slate-300">{T.emailFailed}</dt><dd className="text-xl font-extrabold">{data.email.failed7d}</dd></div>
                  <div><dt className="text-xs text-slate-600 dark:text-slate-300">{T.emailMode}</dt><dd className="text-xl font-extrabold">{data.email.mode}</dd></div>
                </dl>
              </Card>
              <Card title={T.storageTitle}>
                <dl className="grid grid-cols-3 gap-3 text-sm">
                  <div><dt className="text-xs text-slate-600 dark:text-slate-300">{T.files}</dt><dd className="text-xl font-extrabold">{data.storage.files}</dd></div>
                  <div><dt className="text-xs text-slate-600 dark:text-slate-300">{T.size}</dt><dd className="text-xl font-extrabold">{bytes(data.storage.bytes)}</dd></div>
                  <div><dt className="text-xs text-slate-600 dark:text-slate-300">{T.pushSubs}</dt><dd className="text-xl font-extrabold">{data.pushSubscriptions}</dd></div>
                </dl>
              </Card>
              <Card title={T.securityTitle} className="md:col-span-2">
                <dl className="grid grid-cols-2 gap-3 text-sm max-w-md">
                  <div><dt className="text-xs text-slate-600 dark:text-slate-300">{T.failedLogins}</dt><dd className="text-xl font-extrabold">{data.security.failedLogins24h}</dd></div>
                  <div><dt className="text-xs text-slate-600 dark:text-slate-300">{T.rateLimits}</dt><dd className="text-xl font-extrabold">{data.security.rateLimitHits24h}</dd></div>
                </dl>
              </Card>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{data.countersNote}</p>
          </>
        )}
      </DataState>
    </div>
  );
}
