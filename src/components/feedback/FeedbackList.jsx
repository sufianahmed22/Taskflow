import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { friendlyMessage } from '../../utils/friendlyError';
import { FEEDBACK_TEXT } from '../../content/labels';

const A = FEEDBACK_TEXT.admin;

// SuperAdmin tab: the notes people sent (read only)
export default function FeedbackList() {
  const [kind, setKind] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    setError('');
    api.get(`/admin/feedback?page=${page}&limit=20${kind ? `&kind=${kind}` : ''}`)
      .then((r) => alive && setData(r.data.data))
      .catch((err) => alive && (setData(null), setError(friendlyMessage(err, 'We could not load the notes.'))));
    return () => { alive = false; };
  }, [kind, page]);

  return (
    <section aria-labelledby="fb-h" className="space-y-3">
      <h2 id="fb-h" className="text-lg font-extrabold text-slate-900 dark:text-slate-100">{A.tab}</h2>
      <div>
        <label htmlFor="fb-kind" className="block text-xs font-bold mb-1.5">{FEEDBACK_TEXT.kind}</label>
        <select id="fb-kind" value={kind} onChange={(e) => { setKind(e.target.value); setPage(1); }} className="min-h-[44px] text-xs border border-slate-300 rounded-xl px-3 bg-white dark:border-slate-700 dark:bg-slate-900">
          <option value="">{A.all}</option>
          {Object.entries(FEEDBACK_TEXT.kinds).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <div aria-live="polite">
        {!data && !error && <p className="text-sm">{A.loading}</p>}
        {error && <p role="alert" className="text-sm font-medium text-rose-700 dark:text-rose-300">{error}</p>}
        {data && data.items.length === 0 && <p className="text-sm">{A.empty}</p>}
      </div>
      {data && data.items.length > 0 && (
        <div className="overflow-x-auto bg-white rounded-2xl border border-slate-200 p-4 dark:bg-slate-900 dark:border-slate-800">
          <table className="w-full text-xs text-left border-collapse">
            <caption className="sr-only">{A.caption}</caption>
            <thead><tr className="border-b border-slate-200 dark:border-slate-800">{[A.colWhen, A.colPerson, A.colKind, A.colPage, A.colNote].map((h) => <th key={h} scope="col" className="py-2 pr-4 font-bold text-slate-600 dark:text-slate-300">{h}</th>)}</tr></thead>
            <tbody>
              {data.items.map((i) => (
                <tr key={i.id} className="border-b border-slate-100 align-top dark:border-slate-800">
                  <td className="py-2 pr-4 whitespace-nowrap">{new Date(i.createdAt).toLocaleString()}</td>
                  <td className="py-2 pr-4">{i.name}</td>
                  <td className="py-2 pr-4">{FEEDBACK_TEXT.kinds[i.kind]}</td>
                  <td className="py-2 pr-4">{i.pagePath || '—'}</td>
                  <td className="py-2 pr-4 whitespace-pre-wrap break-words max-w-md">{i.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && data.pagination.totalPages > 1 && (
        <div className="flex items-center gap-3">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="min-h-[44px] px-4 rounded-xl text-xs font-bold border border-slate-300 disabled:opacity-50 dark:border-slate-700">{A.newer}</button>
          <span className="text-xs font-semibold">{page} / {data.pagination.totalPages}</span>
          <button type="button" disabled={page >= data.pagination.totalPages} onClick={() => setPage(page + 1)} className="min-h-[44px] px-4 rounded-xl text-xs font-bold border border-slate-300 disabled:opacity-50 dark:border-slate-700">{A.older}</button>
        </div>
      )}
    </section>
  );
}
