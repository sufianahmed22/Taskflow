import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWorkspace } from '../context/WorkspaceContext';
import { Button, Input, Modal, Badge, Avatar } from '../components/ui';
import SEO from '../components/common/SEO';
import { MEMBERS_TEXT } from '../content/labels';
import DisplayPreferences from '../components/settings/DisplayPreferences';
import NotificationPreferences from '../components/settings/NotificationPreferences';
import CalendarCard from '../components/settings/CalendarCard';
import TwoFactorCard from '../components/settings/TwoFactorCard';
import DevicesCard from '../components/settings/DevicesCard';
import PointsHistory from '../components/points/PointsHistory';
import PointRules from '../components/settings/PointRules';
import WeeklySummaryCard from '../components/settings/WeeklySummaryCard';
import BillingCard from '../components/settings/BillingCard';
import {
  Building2,
  Shield,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

export default function SettingsPage() {
  const { user } = useAuth();
  const {
    currentWorkspace,
    updateWorkspace,
    deleteWorkspace,
  } = useWorkspace();

  // Workspace edit state
  const [name, setName] = useState(currentWorkspace?.name || '');
  const [description, setDescription] = useState(currentWorkspace?.description || '');
  const [isUpdatingWs, setIsUpdatingWs] = useState(false);
  const [wsSuccessMsg, setWsSuccessMsg] = useState('');
  const [wsErrorMsg, setWsErrorMsg] = useState('');

  // Delete modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const isOwner = !user?.isSuperAdmin && currentWorkspace?.role === 'owner';
  const isAdmin = !user?.isSuperAdmin && (currentWorkspace?.role === 'admin' || isOwner);

  // Handle Workspace Edit
  const handleUpdateWorkspace = async (e) => {
    e.preventDefault();
    if (!currentWorkspace?._id) return;

    setIsUpdatingWs(true);
    setWsSuccessMsg('');
    setWsErrorMsg('');

    const res = await updateWorkspace(currentWorkspace._id, { name, description });
    setIsUpdatingWs(false);

    if (res.success) {
      setWsSuccessMsg('Workspace settings saved successfully.');
      setTimeout(() => setWsSuccessMsg(''), 4000);
    } else {
      setWsErrorMsg(res.message);
    }
  };

  // Handle Workspace Deletion
  const handleDeleteWorkspace = async () => {
    if (deleteConfirmation !== currentWorkspace?.name) {
      alert('Please type the exact workspace name to confirm deletion.');
      return;
    }

    setIsDeleting(true);
    const res = await deleteWorkspace(currentWorkspace._id);
    setIsDeleting(false);

    if (res.success) {
      setIsDeleteModalOpen(false);
    } else {
      alert(res.message);
    }
  };

  // The Site Owner has no workspace: show only the cards that belong to the person's own account
  if (user?.isSiteOwner) {
    return (
      <div className="space-y-8 max-w-3xl mx-auto animate-in fade-in duration-150" data-testid="site-owner-settings">
        <SEO title="Settings | TaskFlow" description="Your preferences and sign-in security." />
        <DisplayPreferences />
        <TwoFactorCard />
        <DevicesCard />
      </div>
    );
  }

  if (!currentWorkspace) {
    return (
      <div className="py-12 text-center text-slate-500 dark:text-slate-400">
        <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <p className="font-semibold text-slate-700 dark:text-slate-300">No active workspace selected</p>
        <p className="text-xs text-slate-400 mt-1">Please create or switch to a workspace from the sidebar</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-150">
      <SEO
        title="Workspace Settings | TaskFlow"
        description="Your preferences and the details of the workspace."
      />
      <DisplayPreferences />
      <NotificationPreferences />
      <TwoFactorCard />
      <DevicesCard />
      <CalendarCard readOnly={Boolean(user?.isSuperAdmin)} />
      {!user?.isSuperAdmin && <PointsHistory />}
      {isOwner && currentWorkspace?._id && <PointRules workspaceId={currentWorkspace._id} />}
      {currentWorkspace?._id && !user?.isSuperAdmin && <BillingCard />}
      {isOwner && <WeeklySummaryCard />}
      {/* SuperAdmin Read-Only Audit Mode Banner */}
      {user?.isSuperAdmin && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 p-4 rounded-2xl text-xs flex items-center justify-between gap-3 shadow-2xs dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-amber-600 shrink-0 dark:text-amber-400" />
            <span>
              <strong>Super Admin Observation Mode:</strong> Reviewing workspace configuration and members in invisible audit mode. Workspace modifications and deletions are disabled.
            </span>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-amber-200/70 text-amber-900 text-[10px] font-bold uppercase tracking-wider shrink-0">
            Read-Only Observer
          </span>
        </div>
      )}

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight dark:text-slate-100">
          Workspace Settings
        </h1>
        <p className="text-xs text-slate-500 mt-1 dark:text-slate-400">
          Manage your preferences and the workspace details of{' '}
          <span className="font-bold text-slate-700 dark:text-slate-300">{currentWorkspace.name}</span>
        </p>
      </div>

      {/* Workspace General Details Card */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-2xs dark:bg-slate-900 dark:border-slate-800/80">
        <div className="flex items-center gap-3 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold dark:bg-indigo-950/40 dark:text-indigo-400">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">General Workspace Info</h2>
            <p className="text-xs text-slate-400">
              Workspace Slug: <code className="text-indigo-600 bg-indigo-50 px-1 py-0.5 rounded dark:text-indigo-400 dark:bg-indigo-950/40">{currentWorkspace.slug}</code>
            </p>
          </div>
        </div>

        {wsSuccessMsg && (
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 dark:text-emerald-400" />
            <span>{wsSuccessMsg}</span>
          </div>
        )}

        {wsErrorMsg && (
          <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center gap-2 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 dark:text-rose-400" />
            <span>{wsErrorMsg}</span>
          </div>
        )}

        <form onSubmit={handleUpdateWorkspace} className="mt-6 space-y-4 max-w-xl">
          <Input
            label="Workspace Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={!isAdmin}
            required
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 tracking-wide mb-1.5 dark:text-slate-300">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={!isAdmin}
              placeholder="Workspace objectives and goals..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 placeholder-slate-400 disabled:bg-slate-50 disabled:cursor-not-allowed dark:border-slate-700 dark:disabled:bg-slate-800/60"
            />
          </div>

          {isAdmin && (
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isUpdatingWs}
            >
              Save Changes
            </Button>
          )}
        </form>
      </div>

      {/* People, invitations and roles moved to their own page */}
      {isAdmin && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-slate-700 dark:text-slate-200">{MEMBERS_TEXT.settingsNote}</p>
          <Link to="/members" className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl bg-indigo-600 text-white text-xs font-bold focus-visible:ring-2 focus-visible:ring-indigo-500">{MEMBERS_TEXT.settingsLink}</Link>
        </div>
      )}

      {/* Danger Zone (Disabled for SuperAdmin Observer) */}
      {isOwner && !user?.isSuperAdmin && (
        <div className="bg-rose-50/50 dark:bg-rose-950/30 border border-rose-200/80 rounded-3xl p-6 sm:p-8 shadow-2xs space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center font-bold dark:bg-rose-900/40 dark:text-rose-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-rose-900 dark:text-rose-200">Danger Zone</h2>
              <p className="text-xs text-rose-600 dark:text-rose-400">
                Permanently delete this workspace and all associated projects, tasks, and history
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-rose-100 dark:border-rose-800">
            <div>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Delete this workspace</p>
              <p className="text-xs text-slate-500 mt-0.5 dark:text-slate-400">
                Once deleted, all data is gone forever. This cannot be undone.
              </p>
            </div>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setIsDeleteModalOpen(true)}
            >
              Delete Workspace
            </Button>
          </div>
        </div>
      )}

      {/* Delete Workspace Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Are you absolutely sure?"
        description="This action cannot be undone. All projects, tasks, and data will be permanently wiped."
        footer={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsDeleteModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              isLoading={isDeleting}
              onClick={handleDeleteWorkspace}
              disabled={deleteConfirmation !== currentWorkspace.name}
            >
              Permanently Delete
            </Button>
          </>
        }
      >
        <div className="space-y-4 text-xs text-slate-600 dark:text-slate-300">
          <p>
            Please type <span className="font-bold text-slate-900 font-mono dark:text-slate-100">"{currentWorkspace.name}"</span> to confirm:
          </p>
          <Input
            placeholder={currentWorkspace.name}
            value={deleteConfirmation}
            onChange={(e) => setDeleteConfirmation(e.target.value)}
          />
        </div>
      </Modal>
    </div>
  );
}
