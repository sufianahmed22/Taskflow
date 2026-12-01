import React, { useCallback, useEffect, useId, useState } from 'react';
import api from '../../api/axios';
import { friendlyMessage } from '../../utils/friendlyError';
import { BOARD_TEXT as T } from '../../content/labels';

// Leaderboard card: ranking table, my place, streak, and the hide-me switch
export default function Leaderboard({ workspaceId }) {
  const id = useId();
  const [period, setPeriod] = useState('week');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/workspaces/${workspaceId}/leaderboard?period=${period}`);
      setData(res.data.data);
    } catch (err) {
      setError(friendlyMessage(err, 'We could not load the leaderboard.'));
    } finally {
      setLoading(false);
    }
  }, [workspaceId, period]);
  useEffect(() => { load(); }, [load]);

  const toggleHide = async (e) => {
    setError('');
    try {
      await api.patch('/users/me/leaderboard', { optOut: e.target.checked });
      await load();
    } catch (err) {
      setError(friendlyMessage(err, 'We could not save your choice.'));
    }
  };

  const me = data?.me;
  return (
    <section aria-labelledby={`${id}-h`} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 space-y-4">
      <div>
        <h2 id={`${id}-h`} className="text-base font-bold text-slate-900 dark:text-white">{T.title}</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">{T.intro}</p>
      </div>

      <fieldset>
        <legend className="text-xs font-bold mb-1.5">{T.period}</legend>
        <div className="flex flex-wrap gap-2">
          {Object.entries(T.periods).map(([k, label]) => (
            <label key={k} className={`min-h-[44px] inline-flex items-center px-4 rounded-xl border text-xs font-bold cursor-pointer focus-within:ring-2 focus-within:ring-indigo-500 ${period === k ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600'}`}>
              <input type="radio" name={`${id}-period`} className="sr-only" checked={period === k} onChange={() => setPeriod(k)} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div aria-live="polite">
        {loading && <p className="text-xs">{T.loading}</p>}
        {error && <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300">{error}</p>}
      </div>

      {data && (
        <>
          {data.canSeeAll === false && <p className="text-xs text-slate-600 dark:text-slate-300">{T.onlyYours}</p>}
          {data.canSeeAll === false ? null : data.entries.length === 0 ? (
            <p className="text-sm">{T.empty}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <caption className="sr-only">{T.title} - {T.periods[period]}</caption>
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-xs">
                    <th scope="col" className="py-2 pr-3">{T.rank}</th>
                    <th scope="col" className="py-2 pr-3">{T.name}</th>
                    <th scope="col" className="py-2">{T.points}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.entries.map((e) => (
                    <tr key={e.userId} className={`border-b border-slate-100 dark:border-slate-800 ${e.isMe ? 'font-bold' : ''}`}>
                      <td className="py-2 pr-3">{e.rank}</td>
                      <th scope="row" className="py-2 pr-3 font-inherit">{e.name} {e.isMe && T.you}</th>
                      <td className="py-2">{e.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {me && (
            <div className="space-y-1">
              <p className="text-sm font-semibold">{data.canSeeAll === false ? T.myPoints(me.points) : T.myPlace(me.rank, me.points)}</p>
              {me.canHide !== false && me.optedOut && <p className="text-xs text-slate-600 dark:text-slate-300">{T.hiddenNote}</p>}
              <p className="text-xs text-slate-600 dark:text-slate-300">{T.streak(me.streakDays)}</p>
              {me.canHide !== false && <label className="flex items-start gap-2 min-h-[44px] pt-2 text-xs font-bold cursor-pointer">
                <input type="checkbox" className="w-5 h-5 mt-0.5" checked={me.optedOut} onChange={toggleHide} aria-describedby={`${id}-oh`} />
                <span>{T.optOutLabel}<span id={`${id}-oh`} className="block font-normal text-slate-600 dark:text-slate-300">{T.optOutHelp}</span></span>
              </label>}
            </div>
          )}
        </>
      )}
    </section>
  );
}
