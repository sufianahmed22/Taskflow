import React, { useEffect, useId, useRef, useState } from 'react';
import { Repeat } from 'lucide-react';
import api from '../../api/axios';
import { friendlyMessage } from '../../utils/friendlyError';
import { REPEAT_TEXT as T } from '../../content/labels';

export const emptyRepeat = () => ({ frequency: 'weekly', interval: 1, weekdays: [], dayOfMonth: '', startDate: '', endDate: '', time: '08:00', dueInDays: '' });

// Settings stored on a task -> form values
export const repeatFromTask = (rec) =>
  rec
    ? {
        frequency: rec.frequency,
        interval: rec.interval || 1,
        weekdays: rec.weekdays || [],
        dayOfMonth: rec.dayOfMonth ?? '',
        startDate: rec.startDate || '',
        endDate: rec.endDate || '',
        time: rec.time || '08:00',
        dueInDays: rec.dueInDays ?? '',
      }
    : emptyRepeat();

// Form values -> what the server wants (empty boxes are left out)
export const repeatPayload = (v) => {
  const out = { frequency: v.frequency, interval: Number(v.interval) || 1 };
  if (v.frequency === 'weekly' && v.weekdays.length) out.weekdays = [...v.weekdays].sort((a, b) => a - b);
  if (v.frequency === 'monthly' && v.dayOfMonth !== '') out.dayOfMonth = Number(v.dayOfMonth);
  if (v.startDate) out.startDate = v.startDate;
  if (v.endDate) out.endDate = v.endDate;
  if (v.time) out.time = v.time;
  if (v.dueInDays !== '' && v.dueInDays !== null) out.dueInDays = Number(v.dueInDays);
  return out;
};

const field = 'text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 min-h-[44px] focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-600 dark:bg-slate-800/60 dark:border-slate-800 dark:focus:bg-slate-900';
const label = 'block text-xs font-bold text-slate-700 mb-1.5 dark:text-slate-300';

export default function RepeatEditor({ value, onChange, disabled = false }) {
  const id = useId();
  const [dates, setDates] = useState([]);
  const [error, setError] = useState('');
  const seq = useRef(0);
  const set = (patch) => onChange({ ...value, ...patch });

  useEffect(() => {
    const mine = ++seq.current;
    const timer = setTimeout(async () => {
      try {
        const res = await api.post('/tasks/recurrence/preview', repeatPayload(value));
        if (mine !== seq.current) return;
        setDates(res.data.data.dates || []);
        setError('');
      } catch (err) {
        if (mine !== seq.current) return;
        setDates([]);
        setError(friendlyMessage(err, 'We could not work out the dates.'));
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [value]);

  const toggleDay = (d) => set({ weekdays: value.weekdays.includes(d) ? value.weekdays.filter((x) => x !== d) : [...value.weekdays, d] });
  const errId = `${id}-err`;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor={`${id}-n`} className={label}>{T.every}</label>
          <input id={`${id}-n`} type="number" min={1} max={30} value={value.interval} disabled={disabled}
            onChange={(e) => set({ interval: e.target.value })} className={`${field} w-20`} />
        </div>
        <div>
          <label htmlFor={`${id}-f`} className="sr-only">Unit</label>
          <select id={`${id}-f`} value={value.frequency} disabled={disabled} onChange={(e) => set({ frequency: e.target.value })} className={field}>
            {Object.entries(T.units).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>

      {value.frequency === 'weekly' && (
        <fieldset>
          <legend className={label}>{T.onDays}</legend>
          <div className="flex flex-wrap gap-2">
            {T.days.map((name, d) => (
              <label key={name} className={`min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl border text-xs font-bold cursor-pointer focus-within:ring-2 focus-within:ring-indigo-500 ${value.weekdays.includes(d) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800'}`}>
                <input type="checkbox" className="sr-only" checked={value.weekdays.includes(d)} disabled={disabled} onChange={() => toggleDay(d)} />
                {name}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {value.frequency === 'monthly' && (
        <div>
          <label htmlFor={`${id}-dom`} className={label}>{T.dayOfMonth}</label>
          <input id={`${id}-dom`} type="number" min={1} max={31} value={value.dayOfMonth} disabled={disabled} aria-describedby={`${id}-domh`}
            onChange={(e) => set({ dayOfMonth: e.target.value })} className={`${field} w-24`} />
          <p id={`${id}-domh`} className="text-[11px] text-slate-500 mt-1 dark:text-slate-400">{T.dayOfMonthHelp}</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor={`${id}-s`} className={label}>{T.startsOn}</label>
          <input id={`${id}-s`} type="date" value={value.startDate} disabled={disabled} onChange={(e) => set({ startDate: e.target.value })} className={`${field} w-full`} />
        </div>
        <div>
          <label htmlFor={`${id}-e`} className={label}>{T.endsOn}</label>
          <input id={`${id}-e`} type="date" value={value.endDate} disabled={disabled} onChange={(e) => set({ endDate: e.target.value })} className={`${field} w-full`} />
        </div>
        <div>
          <label htmlFor={`${id}-t`} className={label}>{T.at}</label>
          <input id={`${id}-t`} type="time" value={value.time} disabled={disabled} onChange={(e) => set({ time: e.target.value })} className={`${field} w-full`} />
        </div>
        <div>
          <label htmlFor={`${id}-d`} className={label}>{T.dueIn}</label>
          <input id={`${id}-d`} type="number" min={0} max={60} value={value.dueInDays} disabled={disabled} onChange={(e) => set({ dueInDays: e.target.value })} className={`${field} w-full`} />
        </div>
      </div>
      <p className="text-[11px] text-slate-500 dark:text-slate-400">{T.sameTimeZone}</p>

      <div aria-live="polite" id={errId}>
        {error ? (
          <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300">{error}</p>
        ) : (
          <div className="text-xs text-slate-700 dark:text-slate-300">
            <p className="font-bold">{T.next}</p>
            {dates.length ? (
              <ul className="list-disc pl-5">{dates.map((d) => <li key={d}>{new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</li>)}</ul>
            ) : (
              <p className="text-slate-500 dark:text-slate-400">{T.nextNone}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// The "Repeat" box used when making a new task
export function NewTaskRepeat({ value, onChange, blocked }) {
  const id = useId();
  const on = Boolean(value);
  return (
    <div className="p-3.5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200 space-y-3 dark:border-indigo-800">
      <label className="flex items-center gap-2 min-h-[44px] cursor-pointer select-none">
        <input type="checkbox" checked={on} disabled={blocked} aria-describedby={blocked ? `${id}-b` : undefined}
          onChange={(e) => onChange(e.target.checked ? emptyRepeat() : null)} className="w-5 h-5 rounded text-indigo-600 dark:text-indigo-400" />
        <span className="text-xs font-extrabold text-indigo-900 flex items-center gap-1.5 dark:text-indigo-200"><Repeat className="w-4 h-4" aria-hidden="true" /> {T.turnOn}</span>
      </label>
      {blocked && <p id={`${id}-b`} className="text-[11px] text-slate-600 dark:text-slate-300">{T.noDaily}</p>}
      {on && <RepeatEditor value={value} onChange={onChange} />}
    </div>
  );
}

// The "Repeat" box on an existing task
export function TaskRepeat({ task, canEdit, onSaved }) {
  const [value, setValue] = useState(repeatFromTask(task.recurrence));
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isCopy = Boolean(task.recurrenceParentId);
  const has = Boolean(task.recurrence);

  useEffect(() => setValue(repeatFromTask(task.recurrence)), [task.recurrence]);

  if (isCopy) return <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3 dark:text-slate-300 dark:bg-slate-800/60 dark:border-slate-800">{T.copyNote}</p>;
  if (!has && !canEdit) return null;

  const send = async (recurrence, done) => {
    setBusy(true);
    setError('');
    setMsg('');
    try {
      const res = await api.patch(`/tasks/${task._id}`, { recurrence });
      onSaved?.(res.data.data.task);
      setMsg(done);
    } catch (err) {
      setError(friendlyMessage(err, 'We could not save the repeat.'));
    } finally {
      setBusy(false);
    }
  };

  const btn = 'min-h-[44px] px-4 rounded-xl text-xs font-bold focus:outline-hidden focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50';
  return (
    <section aria-labelledby="repeat-h" className="p-3.5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200 space-y-3 dark:border-indigo-800">
      <h3 id="repeat-h" className="text-xs font-extrabold text-indigo-900 flex items-center gap-1.5 dark:text-indigo-200"><Repeat className="w-4 h-4" aria-hidden="true" /> {T.heading}</h3>
      {has && <p className="text-[11px] text-slate-600 dark:text-slate-300">{T.firstNote}</p>}
      {has && !task.recurrence.active && <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300">{T.stoppedBadge}</p>}
      {canEdit ? (
        <>
          {!has && (
            <label className="flex items-center gap-2 min-h-[44px] cursor-pointer text-xs font-bold text-indigo-900 dark:text-indigo-200">
              <input type="checkbox" checked={Boolean(value.__on)} onChange={(e) => setValue({ ...value, __on: e.target.checked })} className="w-5 h-5" />
              {T.turnOn}
            </label>
          )}
          {(has || value.__on) && <RepeatEditor value={value} onChange={setValue} />}
          <div className="flex flex-wrap gap-2">
            {(has || value.__on) && (
              <button type="button" disabled={busy} onClick={() => send(repeatPayload(value), T.saved)} className={`${btn} bg-indigo-600 text-white`}>{T.save}</button>
            )}
            {has && <button type="button" disabled={busy} onClick={() => send(null, T.stopped)} className={`${btn} bg-white border border-slate-300 text-slate-800 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100`}>{T.stop}</button>}
          </div>
        </>
      ) : null}
      <p aria-live="polite" className="text-xs font-medium text-emerald-700 dark:text-emerald-300">{msg}</p>
      {error && <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300">{error}</p>}
    </section>
  );
}
