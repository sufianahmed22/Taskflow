import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import AuthContext, { AuthProvider } from './AuthContext';
import { WorkspaceProvider } from './WorkspaceContext';
import { NoSocketProvider } from './SocketContext';
import { TUTORIAL_TEXT as T } from '../content/labels';

// "Tutorial mode": the real pages run on a pretend company that lives only in memory.
//  - While it is on, `api` is switched to a pretend server (demo/demoApi.js), so nothing can reach the real one.
//  - There is no live connection either (NoSocketProvider).
//  - Leaving the tutorial switches everything back. Nothing is stored.
const DemoContext = createContext({ active: false, role: null, runId: 0, start: () => {}, exit: () => {}, restart: () => {} });

export const DemoProvider = ({ children }) => {
  const [state, setState] = useState({ active: false, role: null, runId: 0 });
  const start = useCallback((role) => setState((s) => ({ active: true, role, runId: s.runId + 1 })), []);
  const exit = useCallback(() => setState((s) => ({ ...s, active: false, role: null })), []);
  const restart = useCallback(() => setState((s) => ({ ...s, runId: s.runId + 1 })), []);
  const value = useMemo(() => ({ ...state, start, exit, restart }), [state, start, exit, restart]);
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
};

export const useDemo = () => useContext(DemoContext);

// Signing out inside the tutorial means "leave the tutorial". It must never touch the real sign-in.
const DemoSession = ({ children }) => {
  const auth = useContext(AuthContext);
  const { exit } = useDemo();
  const navigate = useNavigate();
  const value = useMemo(
    () => ({ ...auth, logout: async () => { exit(); navigate('/'); } }),
    [auth, exit, navigate]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Sits around the page routes. Off: does nothing. On: swaps the server, then shows the pages with their own
// pretend sign-in and workspace.
export const DemoScope = ({ children }) => {
  const { active, role, runId, exit, restart } = useDemo();
  const navigate = useNavigate();
  const [readyFor, setReadyFor] = useState('');
  const token = active ? `${role}:${runId}` : '';

  useEffect(() => {
    if (!active) { setReadyFor(''); return undefined; }
    let cancelled = false;
    let undo = null;
    // The pretend server and its sample company are a separate download, only fetched when a tutorial starts
    import('../demo/demoApi').then(({ createDemoAdapter }) => {
      if (cancelled) return;
      const originalAdapter = api.defaults.adapter;
      api.defaults.adapter = createDemoAdapter(role);
      undo = () => { api.defaults.adapter = originalAdapter; };
      setReadyFor(token);
    });
    return () => {
      cancelled = true;
      if (undo) undo();
      setReadyFor('');
    };
  }, [active, role, runId, token]);

  if (!active) return children;
  if (readyFor !== token) return null;

  return (
    <AuthProvider key={token}>
      <WorkspaceProvider persistChoice={false}>
        <NoSocketProvider>
          <DemoSession>
            {children}
            <div className="h-16" aria-hidden="true" />
            <DemoBar onExit={() => { exit(); navigate('/'); }} onRestart={() => { restart(); navigate('/dashboard'); }} />
          </DemoSession>
        </NoSocketProvider>
      </WorkspaceProvider>
    </AuthProvider>
  );
};

const DemoBar = ({ onExit, onRestart }) => (
  <div
    role="region"
    aria-label={T.barLabel}
    data-testid="demo-bar"
    className="fixed bottom-0 inset-x-0 z-[60] bg-slate-900 text-white px-4 py-2.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs sm:text-sm shadow-lg"
  >
    <span className="font-semibold">{T.barText}</span>
    <span className="flex items-center gap-2">
      <button type="button" onClick={onRestart} className="min-h-[36px] px-3 rounded-lg border border-white/30 hover:bg-white/10 font-semibold">{T.restart}</button>
      <button type="button" onClick={onExit} className="min-h-[36px] px-3 rounded-lg bg-white text-slate-900 hover:bg-slate-100 font-bold">{T.exit}</button>
    </span>
  </div>
);

export default DemoContext;
