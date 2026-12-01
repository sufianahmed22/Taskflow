import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Printer, Download } from 'lucide-react';
import api from '../api/axios';
import { useWorkspace } from '../context/WorkspaceContext';
import { friendlyMessage } from '../utils/friendlyError';
import { REPORT_TEXT as T, EXTRA_REPORT_TEXT as X } from '../content/labels';
import { useAuth } from '../context/AuthContext';
import Workload from '../components/reports/Workload';
import Timesheet from '../components/reports/Timesheet';
import ProjectCharts from '../components/reports/ProjectCharts';

const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const defaultRange = () => {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - 29);
  return { from: ymd(from), to: ymd(to) };
};

const field = 'text-xs font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 min-h-[44px] focus:outline-hidden focus:ring-2 focus:ring-indigo-500/40';
const btn = 'inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl text-xs font-bold focus:outline-hidden focus-visible:ring-2 focus-visible:ring-indigo-500';
const num = (v, suffix = '') => (v === null || v === undefined ? T.none : `${v}${suffix}`);

function Table({ caption, head, rows }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs text-left border-collapse">
        <caption className="text-left text-sm font-bold text-slate-800 dark:text-slate-100 mb-2">{caption}</caption>
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-700">
            {head.map((h) => <th key={h} scope="col" className="py-2 pr-4 font-bold text-slate-600 dark:text-slate-300">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-slate-100 dark:border-slate-800">
              {r.map((c, j) => (j === 0 ? <th key={j} scope="row" className="py-2 pr-4 font-semibold text-slate-800 dark:text-slate-100">{c}</th> : <td key={j} className="py-2 pr-4 text-slate-700 dark:text-slate-200">{c}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ReportsPage() {
  const { currentWorkspace, members } = useWorkspace();
  const { user } = useAuth();
  const role = currentWorkspace?.role;
  const isOwner = !user?.isSuperAdmin && role === 'owner';
  const canApprove = Boolean(user?.isSuperAdmin || ['owner', 'admin'].includes(role));
  const [group, setGroup] = useState('day');
  const [range, setRange] = useState(defaultRange());
  const [projectId, setProjectId] = useState('');
  const [data, setData] = useState(null);
  const [projectOptions, setProjectOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showTable, setShowTable] = useState(false);
  const wsId = currentWorkspace?._id;

  const query = useMemo(() => {
    const p = new URLSearchParams({ from: range.from, to: range.to, group });
    if (projectId) p.set('projectId', projectId);
    return p;
  }, [range, projectId, group]);

  const load = useCallback(async () => {
    if (!wsId) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/workspaces/${wsId}/reports?${query}`);
      setData(res.data.data);
      if (!projectId) setProjectOptions(res.data.data.byProject.map((p) => ({ id: p.projectId, name: p.name })));
    } catch (err) {
      setData(null);
      setError(friendlyMessage(err, 'We could not load the report.'));
    } finally {
      setLoading(false);
    }
  }, [wsId, query, projectId]);

  useEffect(() => { load(); }, [load]);

  const csvHref = (name) => `${api.defaults.baseURL}/workspaces/${wsId}/reports/export.csv?${query}&report=${name}`;
  const s = data?.summary;
  const cards = s && [
    [T.cards.created, s.created], [T.cards.completed, s.completed], [T.cards.open, s.open], [T.cards.overdue, s.overdue],
    [T.cards.inReview, s.inReview], [T.cards.onTime, num(s.onTimeRate, '%')], [T.cards.avgDays, num(s.averageDaysToFinish)], [T.cards.hours, s.hoursWorked],
  ];

  if (!wsId) return <p className="p-6 text-sm">{T.noWorkspace}</p>;

  return (
    <div className="space-y-6 reports-page">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{T.title}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">{T.intro}</p>
          {data && <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-300 mt-1">{T.scope[data.scope]} ({data.range.from} – {data.range.to})</p>}
        </div>
        <div className="print:hidden">
          <button type="button" aria-describedby="pdf-help" onClick={() => window.print()} className={`${btn} bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100`}>
            <Printer className="w-4 h-4" aria-hidden="true" /> {X.pdf}
          </button>
          <p id="pdf-help" className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 max-w-xs">{X.pdfHelp}</p>
        </div>
      </header>

      <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex flex-wrap items-end gap-3 print:hidden">
        <div>
          <label htmlFor="rep-from" className="block text-xs font-bold mb-1.5">{T.from}</label>
          <input id="rep-from" type="date" value={range.from} max={range.to} onChange={(e) => setRange({ ...range, from: e.target.value })} className={field} />
        </div>
        <div>
          <label htmlFor="rep-to" className="block text-xs font-bold mb-1.5">{T.to}</label>
          <input id="rep-to" type="date" value={range.to} min={range.from} onChange={(e) => setRange({ ...range, to: e.target.value })} className={field} />
        </div>
        {projectOptions.length > 1 && (
          <div>
            <label htmlFor="rep-project" className="block text-xs font-bold mb-1.5">{T.project}</label>
            <select id="rep-project" value={projectId} onChange={(e) => setProjectId(e.target.value)} className={field}>
              <option value="">{T.allProjects}</option>
              {projectOptions.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
        )}
        <div>
          <label htmlFor="rep-group" className="block text-xs font-bold mb-1.5">{X.group}</label>
          <select id="rep-group" value={group} onChange={(e) => setGroup(e.target.value)} className={field}>
            <option value="day">{X.byDay}</option>
            <option value="week">{X.byWeek}</option>
          </select>
        </div>
        <button type="submit" className={`${btn} bg-indigo-600 text-white`}>{T.show}</button>
      </form>

      <div aria-live="polite">
        {loading && <p className="text-sm">{T.loading}</p>}
        {error && <p role="alert" className="text-sm font-medium text-rose-700 dark:text-rose-300">{error}</p>}
      </div>

      {data && (
        <>
          <dl className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {cards.map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
                <dt className="text-xs font-semibold text-slate-600 dark:text-slate-300">{label}</dt>
                <dd className="text-2xl font-extrabold text-slate-900 dark:text-white">{value}</dd>
              </div>
            ))}
          </dl>

          <section aria-labelledby="rep-chart" className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-3">
            <h2 id="rep-chart" className="text-sm font-bold">{group === 'week' ? X.chartWeek : T.chartTitle}</h2>
            <div role="img" aria-label={T.chartLabel} className="h-56 w-full print:hidden">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.series || data.perDay} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} minTickGap={24} fontSize={11} />
                  <YAxis allowDecimals={false} fontSize={11} />
                  <Tooltip />
                  <Bar dataKey="completed" name={T.colDone} fill="#4f46e5" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <button type="button" aria-expanded={showTable} onClick={() => setShowTable((v) => !v)} className={`${btn} border border-slate-300 dark:border-slate-600 print:hidden`}>
              {showTable ? T.hideTable : T.showTable}
            </button>
            <div className={showTable ? '' : 'hidden print:block'}>
              <Table caption={group === 'week' ? X.chartWeek : T.chartTitle} head={[group === 'week' ? X.colWeek : T.colDate, T.colMade, T.colDone]} rows={(data.series || data.perDay).filter((d) => d.created || d.completed).map((d) => [d.date, d.created, d.completed])} />
            </div>
          </section>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
              <Table caption={T.byStatus} head={[T.colName, '#']} rows={Object.entries(data.byStatus).map(([k, v]) => [T.statuses[k] || k, v])} />
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
              <Table caption={T.byPriority} head={[T.colName, '#']} rows={Object.entries(data.byPriority).map(([k, v]) => [T.priorities[k] || k, v])} />
            </div>
          </div>

          {data.byProject.length > 0 && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
              <Table caption={T.byProject} head={[T.colName, T.colOpen, T.colDone, T.colLate]} rows={data.byProject.map((p) => [p.name, p.open, p.completed, p.overdue])} />
            </div>
          )}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
            {(data.overdueByProject || []).length === 0 ? (
              <p className="text-sm"><strong>{X.overdueTitle}:</strong> {X.noOverdue}</p>
            ) : (
              <Table caption={X.overdueTitle} head={[T.colName, X.colOverdue, T.colOpen, X.colOldest]} rows={data.overdueByProject.map((p) => [p.name, p.overdue, p.open, p.oldestDaysLate])} />
            )}
          </div>
          {data.people.length > 0 && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
              <Table caption={T.people} head={[T.colName, T.colOpen, T.colDone, T.colLate, T.colHours]} rows={data.people.map((p) => [p.name, p.open, p.completed, p.overdue, p.hoursWorked])} />
            </div>
          )}
          <p className="text-sm"><strong>{T.flags}:</strong> {T.flagsText(data.flags.raised, data.flags.stillOpen)}</p>

          {data.scope !== 'me' && <Workload workspaceId={wsId} isOwner={isOwner} />}
          <ProjectCharts projectId={projectId} from={range.from} to={range.to} />
          <Timesheet workspaceId={wsId} canApprove={canApprove} members={members} />

          <section aria-labelledby="rep-dl" className="print:hidden">
            <h2 id="rep-dl" className="text-sm font-bold mb-2">{T.download}</h2>
            <div className="flex flex-wrap gap-2">
              {[['tasks', T.downloadTasks], ['people', T.downloadPeople], ['projects', T.downloadProjects]].map(([k, label]) => (
                <a key={k} href={csvHref(k)} className={`${btn} bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100`}>
                  <Download className="w-4 h-4" aria-hidden="true" /> {label}
                </a>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
