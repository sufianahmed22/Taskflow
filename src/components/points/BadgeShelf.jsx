import React, { useEffect, useId, useState } from 'react';
import { Award } from 'lucide-react';
import api from '../../api/axios';
import { friendlyMessage } from '../../utils/friendlyError';
import { BOARD_TEXT as T } from '../../content/labels';

export default function BadgeShelf({ workspaceId }) {
  const id = useId();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let alive = true;
    api.get(`/workspaces/${workspaceId}/badges`)
      .then((res) => alive && setData(res.data.data))
      .catch((err) => alive && setError(friendlyMessage(err, 'We could not load your badges.')));
    return () => { alive = false; };
  }, [workspaceId]);

  return (
    <section aria-labelledby={`${id}-h`} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 space-y-3">
      <h2 id={`${id}-h`} className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2"><Award className="w-5 h-5" aria-hidden="true" /> {T.badgesTitle}</h2>
      {error && <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300">{error}</p>}
      {data?.progress && <p className="text-xs text-slate-600 dark:text-slate-300">{T.badgeProgress(data.progress.approved, data.progress.inARow)}</p>}
      {data && (
        <ul className="grid sm:grid-cols-2 gap-3">
          {data.badges.map((b) => (
            <li key={b.code} className={`rounded-2xl border p-3 ${b.earnedAt ? 'border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 dark:border-emerald-700' : 'border-slate-200 dark:border-slate-700'}`}>
              <p className="text-sm font-bold">{b.name} <span className="text-xs font-semibold">- {b.earnedAt ? `${T.earned} ${new Date(b.earnedAt).toLocaleDateString()}` : T.notYet}</span></p>
              <p className="text-xs text-slate-600 dark:text-slate-300">{b.how}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
