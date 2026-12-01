import { describe, it, expect, vi, afterEach } from 'vitest';
import api from '../api/axios';
import { blockedByTutorialLock, setTutorialLocked, isTutorialLocked, TUTORIAL_LOCK_MESSAGE } from './tutorialLock';

afterEach(() => setTutorialLocked(false));

describe('read-only lock', () => {
  it('does nothing while it is off', () => {
    expect(blockedByTutorialLock({ method: 'post', url: '/tasks' })).toBe(false);
  });
  it('refuses every change while on, but lets reads and harmless previews through', () => {
    setTutorialLocked(true);
    for (const method of ['post', 'patch', 'put', 'delete']) expect(blockedByTutorialLock({ method, url: '/tasks/1' })).toBe(true);
    for (const method of ['get', 'head', 'options']) expect(blockedByTutorialLock({ method, url: '/tasks' })).toBe(false);
    expect(blockedByTutorialLock({ method: 'post', url: '/tasks/recurrence/preview' })).toBe(false);
  });
  it('stops changes inside the real api object before they reach the network, and lifts when switched off', async () => {
    const adapter = vi.fn(async (config) => ({ data: { ok: true }, status: 200, statusText: 'OK', headers: {}, config }));
    const original = api.defaults.adapter;
    api.defaults.adapter = adapter;
    try {
      setTutorialLocked(true);
      expect(isTutorialLocked()).toBe(true);
      await expect(api.post('/tasks', { title: 'x' })).rejects.toMatchObject({ response: { status: 403 } });
      await expect(api.patch('/tasks/1', {})).rejects.toBeTruthy();
      await expect(api.delete('/tasks/1')).rejects.toBeTruthy();
      expect(adapter).not.toHaveBeenCalled();
      await api.get('/tasks');
      expect(adapter).toHaveBeenCalledTimes(1);
      const err = await api.post('/tasks', {}).catch((e) => e);
      expect(err.response.data.message).toMatch(/This is a tutorial/);
      expect(err.response.data.message).toContain(TUTORIAL_LOCK_MESSAGE);
      setTutorialLocked(false);
      await api.post('/tasks', { title: 'now allowed' });
      expect(adapter).toHaveBeenCalledTimes(2);
    } finally {
      api.defaults.adapter = original;
    }
  });
});
