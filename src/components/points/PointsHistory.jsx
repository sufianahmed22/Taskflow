import React, { useCallback, useEffect, useId, useState } from 'react';
import { Trophy } from 'lucide-react';
import api from '../../api/axios';
import { useWorkspace } from '../../context/WorkspaceContext';
import { friendlyMessage } from '../../utils/friendlyError';
import { POINTS_TEXT as T } from '../../content/labels';

const sign = (n) => (n > 0 ? `+${n}` : String(n));

// "My points" card: shows why the score changed
export default function PointsHistory() {
  const id = useId();
  const { currentWorkspace } = useWorkspace();
  const wsId = currentWorkspace?._id;
  const [entries, setEntries] = useState([]);
  const [balance, setBalance] = useState(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (p) => {
    if (!wsId) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/workspaces/${wsId}/points/history?page=${p}&limit=10`);
      const d = res.data.data;
      setEntries((prev) => (p === 1 ? d.entries : [...prev, ...d.entries]));
      setBalance(d.balance);
      setPage(p);
      setPages(d.pagination.totalPages);
    } catch (err) {
      setError(friendlyMessage(err, 'We could not load your points.'));
    } finally {
      setLoading(false);
    }
  }, [wsId]);

  useEffect(() => { load(1); }, [load]);

  return (
    <section aria-labelledby={`${id}-h`} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 space-y-3">
      <h2 id={`${id}-h`} className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <Trophy className="w-5 h-5" aria-hidden="true" /> {T.historyTitle}
      </h2>
      {balance !== null && <p className="text-sm font-semibold">{T.balance} <span className="text-lg font-extrabold">{balance}</span></p>}
      {error && <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300">{error}</p>}
      {!loading && !error && entries.length === 0 && <p className="text-sm text-slate-600 dark:text-slate-300">{T.empty}</p>}
      {entries.length > 0 && (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {entries.map((e) => (
            <li key={e.id} className="py-2 flex items-start gap-3 text-sm">
              <span className={`min-w-[3rem] font-extrabold ${e.delta > 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>{sign(e.delta)}</span>
              <span className="flex-1">
                {(T.reasons[e.reason] || (() => e.reason))(e.taskId ? e.taskTitle || T.deletedTask : '')}
                <span className="block text-xs text-slate-500 dark:text-slate-400">{new Date(e.createdAt).toLocaleString()}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
      {loading && <p className="text-xs">{T.loading}</p>}
      {page < pages && !loading && (
        <button type="button" onClick={() => load(page + 1)} className="min-h-[44px] px-4 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-600 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-indigo-500">
          {T.loadMore}
        </button>
      )}
    </section>
  );
}
