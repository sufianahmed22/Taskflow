import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { useWorkspace } from './WorkspaceContext';
import { getToken } from '../api/tokenStore';

const SocketContext = createContext(null);

const SOCKET_SERVER_URL =
  import.meta.env.VITE_SOCKET_URL ||
  (import.meta.env.VITE_API_BASE_URL
    ? import.meta.env.VITE_API_BASE_URL.replace(/\/api\/?$/, '')
    : 'http://localhost:5000');

const NO_SOCKET = {
  socket: null,
  isConnected: false,
  connectionState: 'idle',
  joinTask: () => {},
  leaveTask: () => {},
};

// Small, non-blocking banner shown only while the live connection is down
export const ConnectionBanner = ({ state }) => {
  if (state !== 'reconnecting' && state !== 'offline') return null;
  const offline = state === 'offline';
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="connection-banner"
      className={`fixed bottom-4 left-1/2 z-[100] -translate-x-1/2 rounded-full px-4 py-2 text-xs font-semibold shadow-lg ${
        offline ? 'bg-red-600 text-white' : 'bg-amber-500 text-black'
      }`}
    >
      {offline
        ? 'Live updates are offline. Refresh the page to reconnect.'
        : 'Reconnecting to live updates…'}
    </div>
  );
};

// Used by the tutorial: no live connection at all
export const NoSocketProvider = ({ children }) => (
  <SocketContext.Provider value={NO_SOCKET}>{children}</SocketContext.Provider>
);

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const { currentWorkspace, addWorkspace } = useWorkspace();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionState, setConnectionState] = useState('idle');

  // Values the socket handlers need but that must NOT cause a reconnect when they change
  const workspaceIdRef = useRef(currentWorkspace?._id);
  const isSuperAdminRef = useRef(Boolean(user?.isSuperAdmin));
  const addWorkspaceRef = useRef(addWorkspace);
  workspaceIdRef.current = currentWorkspace?._id;
  isSuperAdminRef.current = Boolean(user?.isSuperAdmin);
  addWorkspaceRef.current = addWorkspace;

  const userId = user?._id;

  // Only the user's identity decides whether a connection exists; a profile update must not reconnect
  useEffect(() => {
    if (!userId) {
      setSocket(null);
      setIsConnected(false);
      setConnectionState('idle');
      return undefined;
    }

    const s = io(SOCKET_SERVER_URL, {
      withCredentials: true,
      auth: (cb) => cb({ token: getToken() || undefined }),
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });
    setSocket(s);
    setConnectionState('reconnecting');

    s.on('connect', () => {
      setIsConnected(true);
      setConnectionState('connected');
      if (workspaceIdRef.current) s.emit('workspace:join', workspaceIdRef.current);
    });

    s.on('workspace:created', (newWs) => {
      if (isSuperAdminRef.current && addWorkspaceRef.current) addWorkspaceRef.current(newWs);
    });

    s.on('disconnect', () => {
      setIsConnected(false);
      // 'io server disconnect' means the server closed us and socket.io will not retry by itself
      setConnectionState('reconnecting');
    });

    s.on('connect_error', () => {
      setIsConnected(false);
      setConnectionState('reconnecting');
    });

    // Reconnect attempts exhausted
    s.io.on('reconnect_failed', () => setConnectionState('offline'));

    return () => {
      s.disconnect();
      setSocket(null);
      setIsConnected(false);
    };
  }, [userId]);

  // Join active workspace room whenever workspace changes
  useEffect(() => {
    if (socket && socket.connected && currentWorkspace?._id) {
      socket.emit('workspace:join', currentWorkspace._id);
    }
  }, [socket, currentWorkspace?._id]);

  const joinTask = useCallback(
    (taskId) => {
      if (socket && taskId) socket.emit('task:join', taskId);
    },
    [socket]
  );

  const leaveTask = useCallback(
    (taskId) => {
      if (socket && taskId) socket.emit('task:leave', taskId);
    },
    [socket]
  );

  return (
    <SocketContext.Provider value={{ socket, isConnected, connectionState, joinTask, leaveTask }}>
      {children}
      <ConnectionBanner state={connectionState} />
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext) || NO_SOCKET;
