import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useWorkspace } from '../context/WorkspaceContext';
import { Button, Input, Modal, Badge, Avatar } from '../components/ui';
import SEO from '../components/common/SEO';
import { useConfirm } from '../components/ui/ConfirmDialog';
import { MEMBERS_TEXT as T, BILLING_TEXT as BT } from '../content/labels';
import { useWorkspaceLimits } from '../hooks/useWorkspaceLimits';
import LimitNote from '../components/billing/LimitNote';
import { invalidateBilling } from '../hooks/useBilling';
import { roleChoices, roleOptionsFor } from '../utils/roles';
import {
  Users, UserPlus, Trash2, CheckCircle2, Mail, Link as LinkIcon, Copy, Check, Clock, XCircle, Shield, Search,
} from 'lucide-react';

// Members page: the people of the workspace, invitations, roles. Owners and Admins only (the SuperAdmin may look).
export default function MembersPage() {
  const { user } = useAuth();
  const confirm = useConfirm();
  const {
    currentWorkspace, members, invitations, inviteByEmail, getInviteLink, revokeInvite, updateMemberRole, removeMember,
  } = useWorkspace();

  const myRole = currentWorkspace?.role;
  const isSuperAdmin = Boolean(user?.isSuperAdmin);
  const isOwner = !isSuperAdmin && myRole === 'owner';
  const isAdmin = !isSuperAdmin && (myRole === 'admin' || isOwner); // Owner or Admin who may change things
  const canOpen = isSuperAdmin || isAdmin;
  const inviteRoles = roleChoices(myRole);

  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState({ kind: '', text: '' });
  const planLimits = useWorkspaceLimits(currentWorkspace?._id);
  const peopleFull = planLimits.maxPeople !== null && planLimits.people >= planLimits.maxPeople;
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('member');
  const [inviting, setInviting] = useState(false);
  const [inviteError, setInviteError] = useState('');
  const [inviteOk, setInviteOk] = useState('');
  const [inviteLink, setInviteLink] = useState('');
  const [loadingLink, setLoadingLink] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isAdmin && currentWorkspace?._id) {
      getInviteLink().then((res) => { if (res?.success && res.url) setInviteLink(res.url); });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, currentWorkspace?._id]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (members || [])
      .filter((m) => m.user && !m.user.isSuperAdmin)
      .filter((m) => !q || `${m.user.name || ''} ${m.user.email || ''}`.toLowerCase().includes(q));
  }, [members, search]);

  if (!currentWorkspace?._id) return <p className="p-6 text-sm">{T.noWorkspace}</p>;
  if (!canOpen) return <p role="alert" className="p-6 text-sm">{T.noAccess}</p>;

  const say = (kind, text) => setNotice({ kind, text });

  const copyLink = async () => {
    let link = inviteLink;
    if (!link) {
      setLoadingLink(true);
      const res = await getInviteLink();
      setLoadingLink(false);
      if (res?.success && res.url) { link = res.url; setInviteLink(res.url); }
      else { say('error', res?.message || 'We could not make the invite link.'); return; }
    }
    try { await navigator.clipboard.writeText(link); } catch { /* the link stays visible to copy by hand */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const closeInvite = () => { setInviteOpen(false); setInviteError(''); setInviteOk(''); };

  const sendInvite = async (e) => {
    e?.preventDefault?.();
    if (!inviteEmail.trim()) { setInviteError('Please type an email address.'); return; }
    setInviting(true); setInviteError(''); setInviteOk('');
    const res = await inviteByEmail(inviteEmail.trim(), inviteRole);
    setInviting(false);
    if (res.success) {
      setInviteOk(res.message);
      invalidateBilling();
      setInviteEmail('');
      setInviteRole('member');
      setTimeout(closeInvite, 1500);
    } else {
      setInviteError(res.message);
    }
  };

  const revoke = async (inv) => {
    const ok = await confirm({
      title: `Cancel the invitation for ${inv.email}?`,
      lose: ['The invitation link stops working.', 'This person will not be able to join with it. You can invite them again later.'],
      loseTitle: 'What will happen:',
      confirmLabel: 'Yes, cancel the invitation',
      cancelLabel: 'No, keep it',
    });
    if (!ok) return;
    const res = await revokeInvite(inv._id);
    if (!res.success) say('error', res.message);
  };

  const changeRole = async (member, role) => {
    setNotice({ kind: '', text: '' });
    const res = await updateMemberRole(member.user._id, role);
    if (!res.success) say('error', res.message);
  };

  const remove = async (memberUser) => {
    const isSelf = memberUser._id === user?._id;
    if (!isOwner && !isSelf) { say('error', 'Only the Workspace Owner can remove people from the workspace.'); return; }
    const ok = await confirm(
      isSelf
        ? {
            title: 'Leave this workspace?',
            lose: ['You lose access to every project and task here.', 'You are taken off all tasks you were assigned to, and your running timers stop.', 'To come back, someone has to invite you again.'],
            loseTitle: 'What will happen:',
            confirmLabel: 'Yes, leave',
          }
        : {
            title: `Remove ${memberUser.name} from the workspace?`,
            message: memberUser.email,
            lose: ['They lose access to every project and task here.', 'They are taken off all tasks they were assigned to, and their running timers stop.', 'Projects they supervised go to the Workspace Owner.', 'To come back, they need a new invitation.'],
            loseTitle: 'What will happen:',
            confirmLabel: 'Yes, remove them',
          }
    );
    if (!ok) return;
    const res = await removeMember(memberUser._id);
    if (!res.success) say('error', res.message);
  };

  return (
    <div className="space-y-6">
      <SEO title="Members | TaskFlow" description="People, invitations and roles of the workspace." />
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">{T.title}</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{T.intro(currentWorkspace.name)}</p>
      </div>

      {isSuperAdmin && (
        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-900 p-3 rounded-2xl text-xs dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200">
          <Shield className="w-4 h-4 text-amber-600 shrink-0 dark:text-amber-400" aria-hidden="true" />
          <span>{T.readOnly}</span>
        </div>
      )}

      <div aria-live="polite">
        {notice.text && (
          <p role={notice.kind === 'error' ? 'alert' : 'status'} className={`text-xs font-medium p-3 rounded-xl border ${notice.kind === 'error' ? 'text-rose-800 bg-rose-50 border-rose-200 dark:text-rose-300 dark:bg-rose-950/40 dark:border-rose-800' : 'text-emerald-800 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/40 dark:border-emerald-800'}`}>
            {notice.text}
          </p>
        )}
      </div>

      {isAdmin && (
        <section aria-labelledby="members-link-h" className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center dark:bg-indigo-950/40 dark:text-indigo-400"><LinkIcon className="w-5 h-5" aria-hidden="true" /></div>
            <div>
              <h2 id="members-link-h" className="text-base font-bold text-slate-800 dark:text-white">{T.linkTitle}</h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">{T.linkIntro}</p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-3.5 py-2.5 text-xs font-mono text-slate-600 dark:text-slate-300 truncate select-all">
              {inviteLink || (loadingLink ? 'Making the invite link...' : 'Click "Copy invite link" to make it')}
            </div>
            <Button variant={copied ? 'secondary' : 'primary'} size="sm" leftIcon={copied ? Check : Copy} onClick={copyLink} isLoading={loadingLink}>
              {copied ? 'Copied!' : 'Copy invite link'}
            </Button>
          </div>
        </section>
      )}

      <section aria-labelledby="members-list-h" className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center dark:bg-indigo-950/40 dark:text-indigo-400"><Users className="w-5 h-5" aria-hidden="true" /></div>
            <h2 id="members-list-h" className="text-base font-bold text-slate-800 dark:text-white">{T.listTitle((members || []).filter((m) => m.user && !m.user.isSuperAdmin).length)}</h2>
          </div>
          {isAdmin && (
            <Button variant="primary" size="sm" leftIcon={UserPlus} onClick={() => setInviteOpen(true)} disabled={peopleFull} title={peopleFull ? BT.peopleFullReason(planLimits.maxPeople) : undefined}>{T.inviteButton}</Button>
          )}
        </div>

        {isAdmin && planLimits.maxPeople !== null && <LimitNote text={BT.peopleUsed(planLimits.people, planLimits.maxPeople)} full={peopleFull} />}

        <div className="relative max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            aria-label={T.search}
            placeholder={T.search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full min-h-[44px] pl-9 pr-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <caption className="sr-only">{T.listTitle(visible.length)}</caption>
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-500 uppercase tracking-wider dark:text-slate-400">
                <th scope="col" className="pb-3 px-2">{T.colMember}</th>
                <th scope="col" className="pb-3 px-2">{T.colRole}</th>
                <th scope="col" className="pb-3 px-2 hidden sm:table-cell">{T.colJoined}</th>
                <th scope="col" className="pb-3 px-2 text-right">{T.colActions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-700 dark:text-slate-200">
              {visible.length === 0 && (
                <tr><td colSpan={4} className="py-6 px-2 text-sm">{T.searchNone}</td></tr>
              )}
              {visible.map((m) => {
                const isMe = m.user._id === user?._id;
                const isWsOwner = m.role === 'owner' || m.user._id === currentWorkspace?.ownerId?._id;
                const options = roleOptionsFor(myRole, m.role);
                // An Owner row is never changed from this page. The server also checks every role change
                const canChangeRole = isAdmin && !isWsOwner && options.some((o) => !o.disabled);
                return (
                  <tr key={m.membershipId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-3">
                        <Avatar name={m.user.name} size="sm" />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-800 dark:text-white text-xs">{m.user.name}</span>
                            {isMe && <span className="text-[10px] bg-indigo-50 text-indigo-600 font-bold px-1.5 rounded dark:bg-indigo-950/40 dark:text-indigo-400">{T.you}</span>}
                            {isWsOwner && <span className="text-[10px] bg-amber-50 text-amber-800 border border-amber-200 font-bold px-1.5 rounded dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800">{T.owner}</span>}
                          </div>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">{m.user.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-2">
                      {canChangeRole ? (
                        <select
                          aria-label={T.roleLabel(m.user.name)}
                          value={m.role}
                          onChange={(e) => changeRole(m, e.target.value)}
                          className="min-h-[44px] bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold rounded-lg px-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          {options.map((o) => (
                            <option key={o.value} value={o.value} disabled={o.disabled}>{T.roles[o.value] || o.value}</option>
                          ))}
                        </select>
                      ) : (
                        <Badge variant={m.role} size="sm">{T.roles[m.role] || m.role}</Badge>
                      )}
                    </td>
                    <td className="py-3 px-2 text-slate-500 text-[11px] hidden sm:table-cell dark:text-slate-400">
                      {m.joinedAt ? new Date(m.joinedAt).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="py-3 px-2 text-right">
                      {(isOwner || (isMe && !isSuperAdmin)) && !(isMe && isWsOwner) && (
                        <button
                          type="button"
                          onClick={() => remove(m.user)}
                          aria-label={isMe ? 'Leave the workspace' : `Remove ${m.user.name} from the workspace`}
                          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:text-rose-400 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {isAdmin && invitations.length > 0 && (
          <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-500" aria-hidden="true" />
              <h3 className="text-xs font-bold text-slate-800 dark:text-white">{T.pendingTitle(invitations.length)}</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <caption className="sr-only">{T.pendingTitle(invitations.length)}</caption>
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-500 uppercase tracking-wider dark:text-slate-400">
                    <th scope="col" className="pb-2.5 px-2">Email</th>
                    <th scope="col" className="pb-2.5 px-2">{T.colRole}</th>
                    <th scope="col" className="pb-2.5 px-2 hidden sm:table-cell">Expires</th>
                    <th scope="col" className="pb-2.5 px-2 text-right">{T.colActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  {invitations.map((inv) => (
                    <tr key={inv._id}>
                      <td className="py-2.5 px-2 font-semibold"><span className="inline-flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />{inv.email}</span></td>
                      <td className="py-2.5 px-2"><Badge variant={inv.role} size="sm">{T.roles[inv.role] || inv.role}</Badge></td>
                      <td className="py-2.5 px-2 text-slate-500 text-[11px] hidden sm:table-cell dark:text-slate-400">{inv.expiresAt ? new Date(inv.expiresAt).toLocaleDateString() : '30 days'}</td>
                      <td className="py-2.5 px-2 text-right">
                        <button
                          type="button"
                          onClick={() => revoke(inv)}
                          aria-label={`Cancel the invitation for ${inv.email}`}
                          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:text-rose-400 dark:hover:bg-rose-950/40"
                        >
                          <XCircle className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      <p className="text-xs text-slate-500 dark:text-slate-400">{T.note}</p>

      <Modal
        isOpen={inviteOpen}
        onClose={closeInvite}
        title={T.inviteTitle}
        description={T.inviteIntro}
        footer={(
          <>
            <Button variant="ghost" size="sm" onClick={closeInvite}>Cancel</Button>
            <Button variant="primary" size="sm" isLoading={inviting} onClick={sendInvite}>{T.inviteSend}</Button>
          </>
        )}
      >
        <form onSubmit={sendInvite} className="space-y-4">
          {inviteOk && (
            <p role="status" className="text-xs text-emerald-800 bg-emerald-50 p-2.5 rounded-xl border border-emerald-200 flex items-center gap-2 dark:text-emerald-300 dark:bg-emerald-950/40 dark:border-emerald-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 dark:text-emerald-400" aria-hidden="true" /><span>{inviteOk}</span>
            </p>
          )}
          {inviteError && <p role="alert" className="text-xs text-rose-700 bg-rose-50 p-2.5 rounded-xl border border-rose-200 dark:text-rose-300 dark:bg-rose-950/40 dark:border-rose-800">{inviteError}</p>}
          <Input label="Email address" type="email" placeholder="colleague@example.com" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} leftIcon={Mail} required />
          {inviteRoles.length > 1 ? (
            <div>
              <label htmlFor="invite-role" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">{T.inviteRole}</label>
              <select id="invite-role" value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                {inviteRoles.map((r) => <option key={r} value={r}>{T.roleHelp[r]}</option>)}
              </select>
            </div>
          ) : (
            <p className="text-xs text-slate-600 dark:text-slate-300">{T.inviteRoleOnlyMember}</p>
          )}
        </form>
      </Modal>
    </div>
  );
}
