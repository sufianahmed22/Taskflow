import React, { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import api from '../api/axios';
import SEO from '../components/common/SEO';
import { friendlyMessage } from '../utils/friendlyError';
import { SITE_DASH_TEXT as T } from '../content/labels';
import { useSiteData, PageHeader, DataState, Card, Pill, Table, btn, when } from '../components/site/siteKit';

const link = 'inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-indigo-700 dark:text-indigo-300 underline';

export default function SiteSeoPage() {
  const { data, error, loading, reload, setData } = useSiteData('/site/seo');
  const [checking, setChecking] = useState(false);
  const [err, setErr] = useState('');

  const again = async () => {
    setChecking(true);
    setErr('');
    try {
      setData((await api.get('/site/seo?refresh=1')).data.data);
    } catch (e) {
      setErr(friendlyMessage(e, T.loadFailed));
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="space-y-6" data-testid="site-seo">
      <SEO title={`${T.seoTitle} | TaskFlow`} description={T.seoIntro} />
      <PageHeader title={T.seoTitle} intro={T.seoIntro}>
        <button type="button" onClick={again} disabled={checking || !data?.configured} className={`${btn} bg-indigo-600 text-white`}>{checking ? T.checking : T.checkAgain}</button>
      </PageHeader>
      {err && <p role="alert" className="text-sm font-medium text-rose-700 dark:text-rose-300">{err}</p>}
      <DataState loading={loading} error={error} data={data} onRetry={reload}>
        {data && !data.configured && <p role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 dark:border-amber-900/60 dark:bg-amber-950/40 p-4 text-sm text-amber-900 dark:text-amber-200">{T.seoNoSite}</p>}
        {data && data.configured && (
          <>
            <p className="text-xs text-slate-600 dark:text-slate-300">{T.seoSite}: <strong>{data.base}</strong> · {T.checkedAt} {when(data.checkedAt)}</p>
            {data.notes.map((n) => <p key={n} className="rounded-2xl border border-sky-200 bg-sky-50 dark:border-sky-900/60 dark:bg-sky-950/40 p-3 text-xs text-sky-900 dark:text-sky-200">{n}</p>)}
            <div className="grid gap-3">
              {data.pages.map((p) => (
                <Card key={p.path}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">{p.path}</h2>
                    {!p.reachable ? <Pill ok={false}>{T.unreachable}</Pill> : p.problems.length ? <Pill ok={false}>{p.problems.length} {T.problemsWord}</Pill> : <Pill ok>{T.pageHealthy}</Pill>}
                  </div>
                  {p.reachable && (
                    <dl className="mt-3 grid gap-1.5 text-xs sm:grid-cols-2">
                      <div><dt className="font-bold">{T.titleLabel} ({p.title.length})</dt><dd className="text-slate-700 dark:text-slate-200 break-words">{p.title || '-'}</dd></div>
                      <div><dt className="font-bold">{T.descLabel} ({p.description.length})</dt><dd className="text-slate-700 dark:text-slate-200 break-words">{p.description || '-'}</dd></div>
                      <div><dt className="font-bold">{T.canonicalLabel}</dt><dd className="text-slate-700 dark:text-slate-200 break-all">{p.canonical || '-'}</dd></div>
                      <div><dt className="font-bold">{T.robotsLabel}</dt><dd className="text-slate-700 dark:text-slate-200">{p.robots || '-'}</dd></div>
                      <div><dt className="font-bold">{T.imageLabel}</dt><dd className="text-slate-700 dark:text-slate-200">{p.ogImage ? T.yes : T.no}</dd></div>
                      <div><dt className="font-bold">{T.jsonLdLabel}</dt><dd className="text-slate-700 dark:text-slate-200">{p.hasJsonLd ? T.yes : T.no}</dd></div>
                    </dl>
                  )}
                  {p.problems.length > 0 && <ul className="mt-3 list-disc pl-5 space-y-1 text-xs text-amber-800 dark:text-amber-200">{p.problems.map((x) => <li key={x}>{x}</li>)}</ul>}
                </Card>
              ))}
            </div>
            <Card title={T.sitemapTitle}>
              <ul className="space-y-1.5 text-sm">
                <li className="flex items-center gap-2"><Pill ok={data.sitemap.reachable}>{data.sitemap.reachable ? T.sitemapOk : T.sitemapBad}</Pill>{data.sitemap.reachable && <span className="text-xs text-slate-600 dark:text-slate-300">{T.sitemapUrls(data.sitemap.urls.length)}</span>}</li>
                <li className="flex items-center gap-2"><Pill ok={data.robots.reachable && !data.robots.blocksEverything}>{!data.robots.reachable ? T.robotsBad : data.robots.blocksEverything ? T.robotsBlocks : T.robotsOk}</Pill></li>
              </ul>
              {data.sitemap.urls.length > 0 && <ul className="mt-3 text-xs text-slate-600 dark:text-slate-300 space-y-0.5 break-all">{data.sitemap.urls.map((u) => <li key={u}>{u}</li>)}</ul>}
            </Card>
          </>
        )}
        {data && (
          <>
            <Card title={T.arrivalsTitle}>
              {data.arrivals.engines.length === 0 ? <p className="text-sm text-slate-600 dark:text-slate-300">{T.arrivalsNone}</p> : (
                <div className="grid gap-4 md:grid-cols-2">
                  <Table caption={T.searchEngines} head={[T.searchEngines, T.views]} rows={data.arrivals.engines.map((r) => [r.name, r.views])} />
                  <Table caption={T.landingPages} head={[T.landingPages, T.views]} rows={data.arrivals.landing.map((r) => [r.name, r.views])} />
                </div>
              )}
            </Card>
            <Card title={T.toolsTitle}>
              <div className="flex flex-wrap gap-x-6">
                <a className={link} href={data.links.searchConsole} target="_blank" rel="noopener noreferrer">{T.searchConsole}<ExternalLink className="w-4 h-4" aria-hidden="true" /></a>
                <a className={link} href={data.links.richResults} target="_blank" rel="noopener noreferrer">{T.richResults}<ExternalLink className="w-4 h-4" aria-hidden="true" /></a>
              </div>
            </Card>
          </>
        )}
      </DataState>
    </div>
  );
}
