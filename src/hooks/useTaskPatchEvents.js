import { useEffect } from 'react';
import { useSocket } from '../context/SocketContext';
import { TASK_PATCH_EVENTS } from '../utils/taskEvents';

// Subscribes to the review/timer events and hands every payload to `onEvent(payload, eventName)`
export const useTaskPatchEvents = (onEvent) => {
  const { socket } = useSocket();
  useEffect(() => {
    if (!socket) return undefined;
    const handlers = TASK_PATCH_EVENTS.map((name) => {
      const fn = (payload) => onEvent(payload, name);
      socket.on(name, fn);
      return [name, fn];
    });
    return () => handlers.forEach(([name, fn]) => socket.off(name, fn));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket]);
};
