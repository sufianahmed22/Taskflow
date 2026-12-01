import React from 'react';
import { useWorkspace } from '../context/WorkspaceContext';
import Leaderboard from '../components/points/Leaderboard';
import BadgeShelf from '../components/points/BadgeShelf';
import { useAuth } from '../context/AuthContext';
import { BOARD_TEXT as T } from '../content/labels';

export default function LeaderboardPage() {
  const { currentWorkspace } = useWorkspace();
  const { user } = useAuth();
  if (!currentWorkspace?._id) return <p className="p-6 text-sm">Pick a workspace first.</p>;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{T.title}</h1>
      <Leaderboard workspaceId={currentWorkspace._id} />
      {!user?.isSuperAdmin && <BadgeShelf workspaceId={currentWorkspace._id} />}
    </div>
  );
}
