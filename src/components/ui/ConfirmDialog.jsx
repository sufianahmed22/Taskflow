import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';

const ConfirmContext = createContext(null);

// Promise-based replacement for window.confirm:
//   const confirm = useConfirm();
//   if (!(await confirm({ title, lose: ['...'], confirmLabel, danger: true }))) return;
// `lose` is a list that says EXACTLY what will be lost / what will change.
export function ConfirmProvider({ children }) {
  const [request, setRequest] = useState(null);
  const resolveRef = useRef(null);
  const cancelRef = useRef(null);

  const confirm = useCallback(
    (options) =>
      new Promise((resolve) => {
        // If a dialog is already open, answer it with "no" first
        if (resolveRef.current) resolveRef.current(false);
        resolveRef.current = resolve;
        setRequest(options || {});
      }),
    []
  );

  const finish = useCallback((answer) => {
    const resolve = resolveRef.current;
    resolveRef.current = null;
    setRequest(null);
    if (resolve) resolve(answer);
  }, []);

  useEffect(() => {
    if (request) setTimeout(() => cancelRef.current?.focus(), 0);
  }, [request]);

  const danger = request?.danger !== false;

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal
        isOpen={Boolean(request)}
        onClose={() => finish(false)}
        title={request?.title || 'Are you sure?'}
        size="sm"
        footer={
          <>
            <button
              ref={cancelRef}
              type="button"
              onClick={() => finish(false)}
              className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              {request?.cancelLabel || 'No, go back'}
            </button>
            <button
              type="button"
              onClick={() => finish(true)}
              className={`min-h-[44px] px-4 rounded-xl text-sm font-bold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                danger ? 'bg-rose-600 hover:bg-rose-700 focus-visible:ring-rose-500' : 'bg-indigo-600 hover:bg-indigo-700 focus-visible:ring-indigo-500'
              }`}
            >
              {request?.confirmLabel || 'Yes, continue'}
            </button>
          </>
        }
      >
        <div className="flex gap-3">
          {danger && <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0 dark:text-rose-400" aria-hidden="true" />}
          <div id="confirm-body" className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
            {request?.message && <p>{request.message}</p>}
            {Array.isArray(request?.lose) && request.lose.length > 0 && (
              <>
                <p className="font-bold">{request.loseTitle || 'What will happen:'}</p>
                <ul className="list-disc pl-5 space-y-1">
                  {request.lose.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </>
            )}
            {request?.footnote && <p className="text-xs text-slate-600 dark:text-slate-300">{request.footnote}</p>}
          </div>
        </div>
      </Modal>
    </ConfirmContext.Provider>
  );
}

// Outside a provider (for example in a small test) fall back to the browser's own question.
export const useConfirm = () => {
  const ctx = useContext(ConfirmContext);
  if (ctx) return ctx;
  return async (options = {}) =>
    typeof window !== 'undefined' && typeof window.confirm === 'function'
      ? window.confirm(`${options.title || 'Are you sure?'}\n${options.message || ''}`)
      : false;
};

export default ConfirmProvider;
