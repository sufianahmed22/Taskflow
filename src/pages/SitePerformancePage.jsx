import React from 'react';
import { ExternalLink } from 'lucide-react';
import SEO from '../components/common/SEO';
import { SITE_DASH_TEXT as T } from '../content/labels';
import { useSiteData, PageHeader, DataState, Card, Stat, Table, btn, when } from '../components/site/siteKit';

const pct = (v) => (v === null || v === undefined ? '-' : `${v}%`);

export default function SitePerformancePage() {
  const { data, error, loading, reload } = useSiteData('/site/performance');
  return (
    <div className="space-y-6" data-testid="site-performance">
      <SEO title={`${T.perfTitle} | TaskFlow`} description={T.perfIntro} />
      <PageHeader title={T.perfTitle} intro={T.perfIntro}>
        {data?.tools?.pageSpeed && data.tools.pageSpeed.includes('url=http') && (
          <a href={data.tools.pageSpeed} target="_blank" rel="noopener noreferrer" className={`${btn} bg-indigo-600 text-white`}>{T.pageSpeed}<ExternalLink className="w-4 h-4" aria-hidden="true" /></a>
        )}
      </PageHeader>
      <DataState loading={loading} error={error} data={data} onRetry={reload}>
        {data && (
          <>
            <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <Stat label={T.apiCalls} value={data.api.calls} />
              <Stat label={T.apiErrors} value={data.api.errors5xx} />
              <Stat label={T.apiMedian} value={`${data.api.p50Ms} ms`} />
              <Stat label={T.apiSlow} value={`${data.api.p95Ms} ms`} />
            </dl>
            <p className="text-xs text-slate-500 dark:text-slate-400">{data.note}</p>
            <Card title={T.slowestTitle}>
              {data.api.slowest.length === 0 ? <p className="text-sm text-slate-600 dark:text-slate-300">{T.empty}</p> : (
                <Table caption={T.slowestTitle} head={[T.endpoint, T.calls, T.avgMs, T.maxMs]} rows={data.api.slowest.map((r) => [r.endpoint, r.calls, `${r.avgMs} ms`, `${r.maxMs} ms`])} />
              )}
            </Card>
            <Card title={T.vitalsTitle}>
              {data.vitals.length === 0 ? <p className="text-sm text-slate-600 dark:text-slate-300">{T.vitalsNone}</p> : (
                <Table caption={T.vitalsTitle} head={[T.page, T.lcpGood, T.clsGood, T.samples]} rows={data.vitals.map((v) => [v.path, pct(v.lcpGoodPercent), pct(v.clsGoodPercent), v.lcpSamples])} />
              )}
            </Card>
            <Card title={T.serverTitle}>
              <dl className="grid gap-2 text-sm sm:grid-cols-2">
                <div><dt className="text-xs text-slate-600 dark:text-slate-300">{T.nodeVersion}</dt><dd className="font-semibold">{data.server.node}</dd></div>
                <div><dt className="text-xs text-slate-600 dark:text-slate-300">{T.startedAt}</dt><dd className="font-semibold">{when(data.server.startedAt)}</dd></div>
              </dl>
            </Card>
          </>
        )}
      </DataState>
    </div>
  );
}
