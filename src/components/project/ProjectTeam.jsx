import React, { useMemo, useState } from 'react';
import { Users, UserPlus, Trash2, Shield } from 'lucide-react';
import api from '../../api/axios';
import { Avatar, Badge, Button, Modal } from '../ui';
import { useConfirm } from '../ui/ConfirmDialog';
import { friendlyMessage } from '../../utils/friendlyError';
import { TEAM_TEXT as T } from '../../content/labels';

// The people on a project: the supervisor first, then everyone added to the team.
// The Owner, the Admins and the supervisor of THIS project may add and remove people (the server checks it too).
export default function ProjectTeam({ project, workspaceMembers = [], canManage = false, onTeamChange }) {
  const confirm = useConfirm();
  const team = project.team || [];
  const [pickerOpen, setPickerOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [chosen, setChosen] = useState([]);
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState([]);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const onTeam = useMemo(() => new Set(team.map((m) => String(m._id))), [team]);
  const candidates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return workspaceMembers
      .filter((m) => m.user && !m.user.isSuperAdmin && !onTeam.has(String(m.user._id)))
      .filter((m) => !q || (m.user.name || '').toLowerCase().includes(q));
  }, [workspaceMembers, onTeam, search]);
  const everyoneIsIn = workspaceMembers.filter((m) => m.user && !m.user.isSuperAdmin).every((m) => onTeam.has(String(m.user._id)));

  const closePicker = () => { setPickerOpen(false); setSearch(''); setChosen([]); setResults([]); };
  const toggle = (id) => setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));

  const addChosen = async () => {
    if (!chosen.length || busy) return;
    setBusy(true); setResults([]); setError('');
    const out = [];
    let latest = null;
    for (const id of chosen) {
      const person = workspaceMembers.find((m) => String(m.user?._id) === String(id));
      const name = person?.user?.name || 'This person';
      try {
        const res = await api.post(`/projects/${project._id}/members`, { userId: id });
        latest = res.data.data.team;
        out.push({ id, ok: true, text: T.done(name) });
      } catch (err) {
        out.push({ id, ok: false, text: T.failed(name, friendlyMessage(err, 'Something went wrong.')) });
      }
    }
    setBusy(false);
    setResults(out);
    if (latest) onTeamChange?.(latest);
    const failedIds = out.filter((r) => !r.ok).map((r) => r.id);
    setChosen(failedIds);
    if (!failedIds.length) {
      setNotice(out.map((r) => r.text).join(' '));
      closePicker();
    }
  };

  const remove = async (member) => {
    setNotice(''); setError('');
    const ok = await confirm({
      title: T.removeTitle(member.name),
      lose: T.removeLose,
      loseTitle: 'What will happen:',
      confirmLabel: T.removeConfirm,
    });
    if (!ok) return;
    try {
      const res = await api.delete(`/projects/${project._id}/members/${member._id}`);
      onTeamChange?.(res.data.data.team);
      setNotice(T.removed(member.name));
    } catch (err) {
      setError(friendlyMessage(err, 'We could not take that person off the project.'));
    }
  };

  const showButtons = canManage && !project.isArchived;

  return (
    <section aria-labelledby="project-team-h" className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 id="project-team-h" className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />{T.title(team.length)}
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{T.intro}</p>
        </div>
        {showButtons && (
          <Button variant="primary" size="sm" leftIcon={UserPlus} onClick={() => setPickerOpen(true)}>{T.add}</Button>
        )}
      </div>

      {canManage && project.isArchived && <p className="text-xs text-slate-600 dark:text-slate-300">{T.archivedNote}</p>}

      <div aria-live="polite">
        {notice && <p role="status" className="text-xs font-medium text-emerald-800 dark:text-emerald-300">{notice}</p>}
        {error && <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300">{error}</p>}
      </div>

      {team.length === 0 ? (
        <p className="text-sm">{T.empty}</p>
      ) : (
        <ul aria-label={T.caption} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {team.map((m) => (
            <li key={m._id} className="p-3 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900/60 flex items-center gap-3">
              <Avatar name={m.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{m.name}</p>
                <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                  {m.isSupervisor && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-purple-800 dark:text-purple-200 bg-purple-100 dark:bg-purple-900/60 px-1.5 rounded">
                      <Shield className="w-3 h-3" aria-hidden="true" />{T.supervisor}
                    </span>
                  )}
                  <Badge variant={m.role} size="sm">{T.roles[m.role] || m.role}</Badge>
                </div>
              </div>
              {showButtons && !m.isSupervisor && (
                <button
                  type="button"
                  onClick={() => remove(m)}
                  aria-label={T.removeFor(m.name)}
                  title={T.remove}
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:text-rose-400 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <Modal
        isOpen={pickerOpen}
        onClose={closePicker}
        title={T.pickerTitle}
        description={T.pickerIntro}
        footer={(
          <>
            <Button variant="ghost" size="sm" onClick={closePicker}>{T.cancel}</Button>
            <Button variant="primary" size="sm" isLoading={busy} disabled={!chosen.length} onClick={addChosen}>{busy ? T.working : T.addChosen(chosen.length)}</Button>
          </>
        )}
      >
        <div className="space-y-3">
          {everyoneIsIn ? (
            <p className="text-sm">{T.nobodyLeft}</p>
          ) : (
            <>
              <input
                type="search"
                aria-label={T.search}
                placeholder={T.search}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {candidates.length === 0 ? (
                <p className="text-sm">{T.nobodyMatches}</p>
              ) : (
                <ul className="max-h-72 overflow-auto divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                  {candidates.map((m) => (
                    <li key={m.user._id}>
                      <label className="flex items-center gap-3 min-h-[44px] px-3 cursor-pointer focus-within:ring-2 focus-within:ring-indigo-500">
                        <input type="checkbox" className="w-5 h-5 rounded text-indigo-600 dark:text-indigo-400" checked={chosen.includes(String(m.user._id))} onChange={() => toggle(String(m.user._id))} />
                        <Avatar name={m.user.name} size="sm" />
                        <span className="text-sm font-medium flex-1 min-w-0 truncate">{m.user.name}</span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">{T.roles[m.role] || m.role}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-xs text-slate-600 dark:text-slate-300" aria-live="polite">{T.chosen(chosen.length)}</p>
            </>
          )}
          {results.some((r) => !r.ok) && (
            <ul role="alert" className="space-y-1">
              {results.filter((r) => !r.ok).map((r) => <li key={r.id} className="text-xs font-medium text-rose-700 dark:text-rose-300">{r.text}</li>)}
            </ul>
          )}
        </div>
      </Modal>
    </section>
  );
}
