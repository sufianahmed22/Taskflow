import React from 'react';
import { Crown, ShieldCheck, ClipboardCheck, User } from 'lucide-react';
import { Modal } from '../ui';
import { TUTORIAL_TEXT as T } from '../../content/labels';

const ICONS = { owner: Crown, admin: ShieldCheck, supervisor: ClipboardCheck, member: User };
export const TUTORIAL_ROLES = ['owner', 'admin', 'supervisor', 'member'];

// "Choose your role" window of the public tutorial
export default function RoleChooser({ isOpen, onClose, onPick }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={T.chooserTitle} description={T.chooserHelp} size="md">
      <ul className="space-y-2" aria-label={T.chooserTitle}>
        {TUTORIAL_ROLES.map((role) => {
          const Icon = ICONS[role];
          return (
            <li key={role}>
              <button
                type="button"
                onClick={() => onPick(role)}
                className="w-full text-left flex items-start gap-3 p-3 min-h-[56px] rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-400 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors"
              >
                <span className="mt-0.5 w-9 h-9 shrink-0 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center dark:bg-indigo-900/40 dark:text-indigo-300"><Icon className="w-5 h-5" /></span>
                <span>
                  <span className="block font-bold text-slate-900 dark:text-slate-100">{T.roles[role].name}</span>
                  <span className="block text-sm text-slate-600 dark:text-slate-400">{T.roles[role].blurb}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Modal>
  );
}
