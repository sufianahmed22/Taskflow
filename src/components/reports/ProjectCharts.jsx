import React, { useEffect, useId, useState } from 'react';
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import api from '../../api/axios';
import { friendlyMessage } from '../../utils/friendlyError';
import { CHARTS_TEXT as T } from '../../content/labels';

function Tbl({ caption, head, rows }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs text-left border-collapse">
        <caption className="text-left text-sm font-bold mb-2">{caption}</caption>
        <thead><tr className="border-b border-slate-200 dark:border-slate-800">{head.map((h) => <th key={h} scope="col" className="py-2 pr-4 font-bold text-slate-600 dark:text-slate-300">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-b border-slate-100 dark:border-slate-800">{r.map((c, j) => (j === 0 ? <th key={j} scope="row" className="py-2 pr-4 font-semibold">{c}</th> : <td key={j} className="py-2 pr-4">{c}</td>))}</tr>)}</tbody>
      </table>
    </div>
  );
}

// Burndown and velocity of one project. Each chart has the same numbers as a table (always in print).
export default function ProjectCharts({ projectId, from, to }) {
  const id = useId();
  const [burn, setBurn] = useState(null);
  const [vel, setVel] = useState(null);
  const [error, setError] = useState('');
  const [table, setTable] = useState(false);

  useEffect(() => {
    if (!projectId) return undefined;
    let alive = true;
    setBurn(null); setVel(null); setError('');
    Promise.all([api.get(`/projects/${projectId}/burndown?from=${from}&to=${to}`), api.get(`/projects/${projectId}/velocity?weeks=8`)])
      .then(([b, v]) => { if (alive) { setBurn(b.data.data); setVel(v.data.data); } })
      .catch((err) => alive && setError(friendlyMessage(err, 'We could not load the charts.')));
    return () => { alive = false; };
  }, [projectId, from, to]);

  if (!projectId) return <p className="text-xs text-slate-600 print:hidden dark:text-slate-300">{T.pickProject}</p>;
  return (
    <section aria-labelledby={`${id}-h`} className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-4">
      <h2 id={`${id}-h`} className="text-sm font-bold">{burn?.project?.name ? `${burn.project.name}: ${T.burndown}` : T.burndown}</h2>
      <div aria-live="polite">
        {!burn && !error && <p className="text-xs">{T.loading}</p>}
        {error && <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300">{error}</p>}
      </div>
      {burn && vel && (
        <>
          <p className="text-[11px] text-slate-600 dark:text-slate-300">{T.note}</p>
          <div role="img" aria-label={T.burndownLabel} className="h-56 w-full print:hidden">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={burn.days} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} minTickGap={24} fontSize={11} /><YAxis allowDecimals={false} fontSize={11} /><Tooltip />
                <Line dataKey="remaining" name={T.colLeft} stroke="#4f46e5" strokeWidth={2} dot={false} />
                <Line dataKey="ideal" name={T.colIdeal} stroke="#64748b" strokeDasharray="5 4" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <h3 className="text-sm font-bold">{T.velocity}</h3>
          <div role="img" aria-label={T.velocityLabel} className="h-48 w-full print:hidden">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vel.weeks} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="weekStart" tickFormatter={(d) => d.slice(5)} fontSize={11} /><YAxis allowDecimals={false} fontSize={11} /><Tooltip />
                <Bar dataKey="completed" name={T.colDone} fill="#4f46e5" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs font-semibold">{T.average(vel.average)}</p>
          <button type="button" aria-expanded={table} onClick={() => setTable((v) => !v)} className="min-h-[44px] px-4 rounded-xl text-xs font-bold border border-slate-300 print:hidden focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700">{table ? T.hideTable : T.showTable}</button>
          <div className={table ? 'space-y-4' : 'hidden print:block space-y-4'}>
            <Tbl caption={T.burndown} head={[T.colDate, T.colTotal, T.colDone, T.colLeft, T.colIdeal]} rows={burn.days.map((d) => [d.date, d.total, d.done, d.remaining, d.ideal])} />
            <Tbl caption={T.velocity} head={[T.colWeek, T.colDone]} rows={vel.weeks.map((w) => [w.weekStart, w.completed])} />
          </div>
        </>
      )}
    </section>
  );
}
