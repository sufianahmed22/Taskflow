// Small data hooks for the billing screens. They do not need a QueryClientProvider, so any page can use them.
// Answers are remembered for a minute; call invalidateBilling() after something changed (plan, workspace, project).
import { useCallback, useEffect, useState } from 'react';
import api from '../api/axios';

const TTL = 60 * 1000;
const cache = new Map(); // key -> { at, data }
const listeners = new Set();

export const invalidateBilling = () => {
  cache.clear();
  listeners.forEach((fn) => fn());
};

const fresh = (key) => {
  const hit = cache.get(key);
  return hit && Date.now() - hit.at < TTL ? hit : null;
};

function useBillingResource(key, load, enabled = true) {
  const [tick, setTick] = useState(0);
  const [state, setState] = useState(() => {
    const hit = fresh(key);
    return { data: hit?.data, isLoading: enabled && !hit, isError: false };
  });

  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    listeners.add(bump);
    return () => { listeners.delete(bump); };
  }, []);

  useEffect(() => {
    if (!enabled) { setState({ data: undefined, isLoading: false, isError: false }); return undefined; }
    const hit = fresh(key);
    if (hit) { setState({ data: hit.data, isLoading: false, isError: false }); return undefined; }
    let alive = true;
    setState((s) => ({ ...s, isLoading: true, isError: false }));
    Promise.resolve()
      .then(load)
      .then((data) => {
        cache.set(key, { at: Date.now(), data });
        if (alive) setState({ data, isLoading: false, isError: false });
      })
      .catch(() => { if (alive) setState({ data: undefined, isLoading: false, isError: true }); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled, tick]);

  const refetch = useCallback(() => invalidateBilling(), []);
  return { ...state, refetch };
}

export const usePlans = () =>
  useBillingResource('plans', async () => (await api.get('/billing/plans')).data.data);

export const useTestCards = () =>
  useBillingResource('cards', async () => (await api.get('/billing/test-cards')).data.data);

// The plan of the signed-in PERSON (it covers every workspace they own)
export const useMyBilling = (userId, enabled = true) =>
  useBillingResource(`me:${userId}`, async () => (await api.get('/billing/me')).data.data, Boolean(userId) && enabled);

// One workspace: the Owner's plan and what THIS workspace uses
export const useBillingStatus = (workspaceId, enabled = true) =>
  useBillingResource(`status:${workspaceId}`, async () => (await api.get(`/billing/status/${workspaceId}`)).data.data, Boolean(workspaceId) && enabled);

export const money = (cents) => (cents === 0 ? 'Free' : `$${(cents / 100).toFixed(cents % 100 ? 2 : 0)}`);
