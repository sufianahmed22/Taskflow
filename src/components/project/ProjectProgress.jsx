import React, { useState } from 'react';
import { Play, CheckCircle2 } from 'lucide-react';
import api from '../../api/axios';
import { Badge, Button } from '../ui';
import { useConfirm } from '../ui/ConfirmDialog';
import { friendlyMessage } from '../../utils/friendlyError';
import { PROGRESS_TEXT as T } from '../../content/labels';

const day = (d) => (d ? new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '');

// Status line plus the Start / Complete buttons of a project. The server checks every rule again.
//  - Start: people on the project team, while the project is "Not started"
//  - Complete: the team, the supervisor, an Admin or the Owner, while it is "In progress" and every task is done
export default function ProjectProgress({ project, user, workspaceRole, onChange }) {
  const confirm = useConfirm();
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');

  const mine = String(user?._id || '');
  const readOnly = Boolean(user?.isSuperAdmin) || project.isArchived;
  const onTeam = (project.memberIds || []).some((id) => String(id?._id || id) === mine);
  const isSupervisor = String(project.supervisorId?._id || project.supervisorId || '') === mine && mine !== '';
  const lead = ['owner', 'admin'].includes(workspaceRole);

  const stats = project.taskStats || {};
  const total = stats.total || 0;
  const left = Math.max(0, total - (stats.done || 0));

  const canStart = !readOnly && project.status === 'planning' && onTeam;
  const canComplete = !readOnly && project.status === 'active' && (onTeam || isSupervisor || lead);
  const blocker = total === 0 ? T.noTasks : left > 0 ? T.tasksLeft(left) : '';

  const run = async (kind) => {
    setBusy(kind); setError('');
    try {
      const res = await api.post(`/projects/${project._id}/${kind}`);
      onChange?.(res.data.data.project);
    } catch (err) {
      setError(friendlyMessage(err));
    } finally {
      setBusy('');
    }
  };
  const askComplete = async () => {
    const ok = await confirm({ title: T.completeTitle, message: T.completeMessage, lose: T.completeLose, loseTitle: 'Good to know:', confirmLabel: T.completeConfirm, danger: false });
    if (ok) run('complete');
  };

  const label = T.status[project.status] || project.status;
  let detail = '';
  if (project.status === 'planning') detail = T.notStartedHelp;
  else if (project.status === 'completed' && project.completedBy?.name) detail = T.completedBy(project.completedBy.name, day(project.completedAt));
  else if (project.startedBy?.name) detail = T.startedBy(project.startedBy.name, day(project.startedAt));

  return (
    <div className="flex flex-wrap items-center gap-3" data-testid="project-progress">
      <Badge variant={project.status} size="sm" dot>{label}</Badge>
      {detail && <span className="text-xs text-slate-500 dark:text-slate-400">{detail}</span>}
      {canStart && (
        <Button variant="primary" size="sm" leftIcon={Play} disabled={busy === 'start'} onClick={() => run('start')}>
          {busy === 'start' ? T.starting : T.start}
        </Button>
      )}
      {canComplete && (
        <div className="flex flex-col gap-1">
          <Button variant="primary" size="sm" leftIcon={CheckCircle2} disabled={Boolean(blocker) || busy === 'complete'} onClick={askComplete}>
            {busy === 'complete' ? T.completing : T.complete}
          </Button>
          {blocker && <span className="text-[11px] text-slate-500 dark:text-slate-400">{blocker}</span>}
        </div>
      )}
      {error && <p role="alert" className="w-full text-xs text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
}
