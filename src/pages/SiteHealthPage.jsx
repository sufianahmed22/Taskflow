import React from 'react';
import SEO from '../components/common/SEO';
import { SITE_DASH_TEXT as T } from '../content/labels';
import { useSiteData, PageHeader, DataState, Card, Pill, Table, when } from '../components/site/siteKit';

export default function SiteHealthPage() {
  const { data, error, loading, reload } = useSiteData('/site/health');
  return (
    <div className="space-y-6" data-testid="site-health">
      <SEO title={`${T.healthTitle} | TaskFlow`} description={T.healthIntro} />
      <PageHeader title={T.healthTitle} intro={T.healthIntro} />
      <DataState loading={loading} error={error} data={data} onRetry={reload}>
        {data && (
          <>
            <Card title={T.environment}>
              <dl className="grid gap-2 text-sm sm:grid-cols-3">
                <div><dt className="text-xs text-slate-600 dark:text-slate-300">{T.environment}</dt><dd className="font-semibold">{data.environment}</dd></div>
                <div><dt className="text-xs text-slate-600 dark:text-slate-300">{T.nodeVersion}</dt><dd className="font-semibold">{data.node}</dd></div>
                <div><dt className="text-xs text-slate-600 dark:text-slate-300">{T.database}</dt><dd><Pill ok={data.database.ok}>{data.database.label}</Pill></dd></div>
              </dl>
            </Card>
            <Card title={T.setting}>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <caption className="sr-only">{T.healthTitle}</caption>
                  <thead><tr className="border-b border-slate-200 dark:border-slate-800">
                    <th scope="col" className="py-2 pr-4 font-bold">{T.setting}</th>
                    <th scope="col" className="py-2 pr-4 font-bold">{T.state}</th>
                  </tr></thead>
                  <tbody>
                    {data.settings.map((s) => (
                      <tr key={s.name} className="border-b border-slate-100 dark:border-slate-800">
                        <th scope="row" className="py-2 pr-4 font-semibold text-slate-800 dark:text-slate-100">{s.label}<span className="block font-mono text-[11px] font-normal text-slate-500 dark:text-slate-400">{s.name}</span></th>
                        <td className="py-2 pr-4"><Pill ok={s.set || /Optional/.test(s.note)}>{s.set ? T.isSet : T.notSet}</Pill>{s.note && <span className="ml-2 text-slate-600 dark:text-slate-300">{s.note}</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
            <Card title={T.warningsTitle}>
              {data.warnings.length === 0 ? <p className="text-sm text-slate-600 dark:text-slate-300">{T.warningsNone}</p> : (
                <Table caption={T.warningsTitle} head={[T.lastRun, T.warningsTitle]} rows={data.warnings.map((w) => [when(w.at), w.text])} />
              )}
            </Card>
          </>
        )}
      </DataState>
    </div>
  );
}
