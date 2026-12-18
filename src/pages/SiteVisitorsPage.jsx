import React, { useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { Trash2 } from 'lucide-react';
import api from '../api/axios';
import SEO from '../components/common/SEO';
import { useConfirm } from '../components/ui/ConfirmDialog';
import { friendlyMessage } from '../utils/friendlyError';
import { SITE_DASH_TEXT as T } from '../content/labels';
import { useSiteData, PageHeader, DataState, Card, Stat, Table, btn } from '../components/site/siteKit';

const RANGES = ['today', '7d', '30d', '90d'];

export default function SiteVisitorsPage() {
  const [range, setRange] = useState('7d');
  const [showTable, setShowTable] = useState(false);
  const [note, setNote] = useState({ text: '', bad: false });
  const { data, error, loading, reload } = useSiteData(`/site/visitors?range=${range}`);
  const confirm = useConfirm();

  const wipe = async () => {
    const ok = await confirm({ title: T.deleteConfirmTitle, message: T.deleteConfirmText, confirmLabel: T.deleteAll, danger: true });
    if (!ok) return;
    try {
      await api.delete('/site/visitors');
      setNote({ text: T.deleted, bad: false });
      reload();
    } catch (err) {
      setNote({ text: friendlyMessage(err, T.deleteFailed), bad: true });
    }
  };

  const empty = data && data.totals.views === 0;
  const named = (list, map) => list.map((r) => [map?.[r.name] || r.name, r.views, r.uniques]);

  return (
    <div className="space-y-6" data-testid="site-visitors">
      <SEO title={`${T.visTitle} | TaskFlow`} description={T.visIntro} />
      <PageHeader title={T.visTitle} intro={T.visIntro}>
        <div role="group" aria-label={T.rangeLabel} className="flex gap-1">
          {RANGES.map((r) => (
            <button key={r} type="button" aria-pressed={range === r} onClick={() => setRange(r)}
              className={`${btn} ${range === r ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'}`}>
              {T.ranges[r]}
            </button>
          ))}
        </div>
      </PageHeader>
      <div aria-live="polite">{note.text && <p role={note.bad ? 'alert' : 'status'} className={`text-sm font-medium ${note.bad ? 'text-rose-700 dark:text-rose-300' : 'text-emerald-700 dark:text-emerald-300'}`}>{note.text}</p>}</div>
      <DataState loading={loading} error={error} data={data} onRetry={reload} empty={empty}>
        {data && (
          <>
            <dl className="grid grid-cols-2 gap-3 max-w-md">
              <Stat label={T.totalViews} value={data.totals.views} />
              <Stat label={T.totalVisitors} value={data.totals.visitors} />
            </dl>
            <Card title={T.chartTitle}>
              <div className="h-64" role="img" aria-label={T.chartTitle}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.series} margin={{ top: 5, right: 10, bottom: 0, left: -15 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.3} />
                    <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} tickFormatter={(d) => d.slice(5)} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="views" name={T.viewsWord} stroke="#4f46e5" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="visitors" name={T.visitorsWord} stroke="#059669" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <button type="button" onClick={() => setShowTable((s) => !s)} aria-expanded={showTable} className={`${btn} mt-3 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200`}>
                {showTable ? T.hideTable : T.showTable}
              </button>
              {showTable && <div className="mt-3"><Table caption={T.chartTitle} head={[T.day, T.views, T.visitors]} rows={data.series.map((r) => [r.day, r.views, r.visitors])} /></div>}
            </Card>
            <div className="grid gap-4 md:grid-cols-2">
              <Card title={T.topPages}><Table caption={T.topPages} head={[T.page, T.views, T.visitors]} rows={named(data.pages)} /></Card>
              <Card title={T.referrerGroups}><Table caption={T.referrerGroups} head={[T.referrerGroups, T.views, T.visitors]} rows={named(data.referrerGroups, T.groups)} /></Card>
              <Card title={T.topReferrers}>{data.referrers.length ? <Table caption={T.topReferrers} head={[T.topReferrers, T.views, T.visitors]} rows={named(data.referrers)} /> : <p className="text-sm">{T.empty}</p>}</Card>
              <Card title={T.campaigns}>{data.campaigns.length ? <Table caption={T.campaigns} head={[T.campaigns, T.views, T.visitors]} rows={named(data.campaigns)} /> : <p className="text-sm">{T.empty}</p>}</Card>
              <Card title={T.devices}><Table caption={T.devices} head={[T.devices, T.views, T.visitors]} rows={named(data.devices, T.deviceNames)} /></Card>
              <Card title={T.countries}>
                {data.countries.length ? <Table caption={T.countries} head={[T.countries, T.views, T.visitors]} rows={named(data.countries)} /> : <p className="text-sm text-slate-600 dark:text-slate-300">{T.countriesNote}</p>}
              </Card>
            </div>
          </>
        )}
      </DataState>
      <Card title={T.privacyTitle}>
        <p className="text-sm text-slate-700 dark:text-slate-200">{T.privacyYes}</p>
        <p className="text-sm text-slate-700 dark:text-slate-200 mt-2">{T.privacyNo}</p>
        <button type="button" onClick={wipe} className={`${btn} mt-4 bg-rose-600 text-white`}><Trash2 className="w-4 h-4" aria-hidden="true" />{T.deleteAll}</button>
      </Card>
    </div>
  );
}
