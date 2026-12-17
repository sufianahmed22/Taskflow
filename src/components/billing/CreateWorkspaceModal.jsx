import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Modal, Button, Input } from '../ui';
import { useAuth } from '../../context/AuthContext';
import { useDemo } from '../../context/DemoContext';
import { usePlans, useMyBilling, invalidateBilling, money } from '../../hooks/useBilling';
import { BILLING_TEXT as T } from '../../content/labels';
import SandboxBanner from './SandboxBanner';

const linkBtn = 'inline-flex min-h-[44px] items-center justify-center rounded-xl px-4 text-sm font-bold';

// "Create workspace" window. It first tells the person what their plan allows, and when they have
// reached the workspace limit it offers the bigger plans instead of the form.
export default function CreateWorkspaceModal({ isOpen, onClose, createWorkspace }) {
  const { user } = useAuth();
  const { active: demo } = useDemo();
  const { data: me } = useMyBilling(user?._id, isOpen && !demo);
  const { data: plansData } = usePlans();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const blocked = Boolean(me) && !me.canCreateWorkspace;
  const plans = plansData?.plans || [];
  const bigger = me ? plans.filter((p) => p.key !== 'free' && p.key !== me.plan && (p.limits.workspaces > me.limits.workspaces)) : [];

  const submit = async (e) => {
    e?.preventDefault();
    if (!name.trim()) { setError(T.nameRequired); return; }
    setCreating(true); setError('');
    const res = await createWorkspace(name, description);
    setCreating(false);
    if (res.success) {
      invalidateBilling();
      setName(''); setDescription('');
      onClose();
    } else {
      setError(res.message);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create New Workspace"
      description="A workspace separates projects, tasks, and team members."
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>Cancel</Button>
          <Link to="/pricing" onClick={onClose} className={`${linkBtn} border border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800`}>{T.seePlans}</Link>
          {!blocked && (
            <Button variant="primary" size="sm" isLoading={creating} onClick={submit}>
              {me?.plan === 'free' ? T.continueFree : T.createWorkspace}
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-4">
        <SandboxBanner />
        {demo && <p className="rounded-xl border border-slate-200 p-3 text-xs text-slate-700 dark:border-slate-800 dark:text-slate-200">{T.demoOffer}</p>}
        {me && (
          <section aria-label={T.yourPlanIs(me.planName)} className="rounded-2xl border border-indigo-200 bg-indigo-50 p-3 text-xs text-slate-700 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-slate-200">
            <p className="font-black text-slate-900 dark:text-slate-100">{T.yourPlanIs(me.planName)}</p>
            <p className="mt-1">{T.planAllows(me.limits)}</p>
            <p className="mt-1">{T.workspacesOwnedLine(me.usage.workspacesOwned, me.limits.workspaces)}</p>
            {me.plan === 'free' && plans.length > 0 && (
              <ul className="mt-2 space-y-1">
                {plans.filter((p) => p.key !== 'free').map((p) => (
                  <li key={p.key}><span className="font-bold">{p.name}</span> {money(p.priceCents)} {T.perMonth}: {T.planAllows(p.limits)}</li>
                ))}
              </ul>
            )}
          </section>
        )}
        {blocked ? (
          <div role="alert" className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
            <p className="font-black">{T.blockedTitle}</p>
            <p>{T.blockedText(me.planName, me.limits.workspaces)}</p>
            {me.canSubscribe && bigger.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {bigger.map((p) => (
                  <Link key={p.key} to={`/billing/checkout?plan=${p.key}`} onClick={onClose} className={`${linkBtn} bg-indigo-600 text-white hover:bg-indigo-700`}>{T.choose(p.name)}</Link>
                ))}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            {error && <p role="alert" className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-200 dark:text-rose-400 dark:bg-rose-950/40 dark:border-rose-800">{error}</p>}
            <Input label="Workspace Name" placeholder="e.g. Apex Marketing, Engineering Core" value={name} onChange={(e) => setName(e.target.value)} required />
            <div>
              <label htmlFor="ws-desc" className="block text-xs font-semibold text-slate-700 tracking-wide mb-1.5 dark:text-slate-300">Description (Optional)</label>
              <textarea
                id="ws-desc"
                rows={3}
                placeholder="Briefly describe what this workspace is dedicated to..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 placeholder-slate-400 bg-white text-slate-900 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:placeholder-slate-500"
              />
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}
