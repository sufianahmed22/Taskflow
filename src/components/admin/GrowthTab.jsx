import React, { useCallback, useEffect, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import api from '../../api/axios';
import { friendlyMessage } from '../../utils/friendlyError';
import { GROWTH_TEXT as T } from '../../content/labels';

const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const initial = () => { const to = new Date(); const from = new Date(); from.setDate(from.getDate() - 29); return { from: ymd(from), to: ymd(to) }; };
const field = 'text-xs font-medium bg-white border border-slate-300 rounded-xl px-3 min-h-[44px] focus:outline-hidden focus:ring-2 focus:ring-indigo-500/40 dark:bg-slate-900 dark:border-slate-700';
const btn = 'inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl text-xs font-bold focus-visible:ring-2 focus-visible:ring-indigo-500';
const cell = (r) => (r.percent === null ? T.notYet : `${r.percent}% (${r.people})`);

function Table({ caption, head, rows }) {
  return (
    <div className="overflow-x-auto bg-white rounded-2xl border border-slate-200 p-4 dark:bg-slate-900 dark:border-slate-800">
      <table className="w-full text-xs text-left border-collapse">
        <caption className="text-left text-sm font-bold text-slate-800 mb-2 dark:text-slate-100">{caption}</caption>
        <thead><tr className="border-b border-slate-200 dark:border-slate-800">{head.map((h) => <th key={h} scope="col" className="py-2 pr-4 font-bold text-slate-600 dark:text-slate-300">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-b border-slate-100 dark:border-slate-800">{r.map((c, j) => (j === 0 ? <th key={j} scope="row" className="py-2 pr-4 font-semibold">{c}</th> : <td key={j} className="py-2 pr-4">{c}</td>))}</tr>)}</tbody>
      </table>
    </div>
  );
}

// SuperAdmin "Growth" tab: numbers only, no email addresses
export default function GrowthTab() {
  const [range, setRange] = useState(initial());
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showTable, setShowTable] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setData((await api.get(`/admin/analytics?from=${range.from}&to=${range.to}`)).data.data); }
    catch (err) { setData(null); setError(friendlyMessage(err, 'We could not load the growth numbers.')); }
    finally { setLoading(false); }
  }, [range]);
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section aria-labelledby="gr-h" className="space-y-5">
      <h2 id="gr-h" className="text-lg font-extrabold text-slate-900 dark:text-slate-100">{T.title}</h2>
      <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex flex-wrap items-end gap-3">
        <div><label htmlFor="gr-from" className="block text-xs font-bold mb-1.5">{T.from}</label><input id="gr-from" type="date" value={range.from} max={range.to} onChange={(e) => setRange({ ...range, from: e.target.value })} className={field} /></div>
        <div><label htmlFor="gr-to" className="block text-xs font-bold mb-1.5">{T.to}</label><input id="gr-to" type="date" value={range.to} min={range.from} onChange={(e) => setRange({ ...range, to: e.target.value })} className={field} /></div>
        <button type="submit" className={`${btn} bg-indigo-600 text-white`}>{T.show}</button>
      </form>
      <div aria-live="polite">
        {loading && <p className="text-sm">{T.loading}</p>}
        {error && <p role="alert" className="text-sm font-medium text-rose-700 dark:text-rose-300">{error}</p>}
      </div>
      {data && (
        <>
          <p className="text-xs text-slate-600 dark:text-slate-300">{data.definition}</p>
          <dl className="grid grid-cols-2 gap-3 max-w-md">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><dt className="text-xs font-semibold">{T.active7}</dt><dd className="text-2xl font-extrabold">{data.activeWorkspaces.last7Days}</dd></div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><dt className="text-xs font-semibold">{T.active30}</dt><dd className="text-2xl font-extrabold">{data.activeWorkspaces.last30Days}</dd></div>
          </dl>
          {data.signupsPerDay.every((d) => !d.count) ? <p className="text-sm">{T.empty}</p> : (
            <div className="space-y-3">
              <div role="img" aria-label={T.chartLabel} className="h-56 w-full bg-white rounded-2xl border border-slate-200 p-3 dark:bg-slate-900 dark:border-slate-800">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.signupsPerDay} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} minTickGap={24} fontSize={11} /><YAxis allowDecimals={false} fontSize={11} /><Tooltip />
                    <Bar dataKey="count" name={T.colSignups} fill="#4f46e5" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <button type="button" aria-expanded={showTable} onClick={() => setShowTable((v) => !v)} className={`${btn} border border-slate-300 dark:border-slate-700`}>{showTable ? T.hideTable : T.showTable}</button>
              {showTable && <Table caption={T.signupsDay} head={[T.colDate, T.colSignups]} rows={data.signupsPerDay.filter((d) => d.count).map((d) => [d.date, d.count])} />}
            </div>
          )}
          {data.signupsPerWeek.length > 0 && <Table caption={T.signupsWeek} head={[T.colWeek, T.colSignups]} rows={data.signupsPerWeek.map((w) => [w.weekStart, w.count])} />}
          {data.retention.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs text-slate-600 dark:text-slate-300">{T.retentionHelp}</p>
              <Table caption={T.retention} head={[T.colWeek, T.colCohort, T.colW1, T.colW4]} rows={data.retention.map((r) => [r.weekStart, r.signedUp, cell(r.week1), cell(r.week4)])} />
            </div>
          )}
        </>
      )}
    </section>
  );
}
