import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { isTrackable, trackPageView, resetAnalyticsForTests } from './analytics';

const nav = (extra = {}) => ({ doNotTrack: null, globalPrivacyControl: false, webdriver: false, ...extra });

describe('visitor counting (client)', () => {
  it('only counts public pages, never on localhost, and respects Do Not Track and Global Privacy Control', () => {
    expect(isTrackable('/pricing', { nav: nav(), host: 'site.example.com' })).toBe(true);
    expect(isTrackable('/dashboard', { nav: nav(), host: 'site.example.com' })).toBe(false);
    expect(isTrackable('/billing/success', { nav: nav(), host: 'site.example.com' })).toBe(false);
    expect(isTrackable('/pricing', { nav: nav(), host: 'localhost' })).toBe(false);
    expect(isTrackable('/pricing', { nav: nav({ doNotTrack: '1' }), host: 'site.example.com' })).toBe(false);
    expect(isTrackable('/pricing', { nav: nav({ globalPrivacyControl: true }), host: 'site.example.com' })).toBe(false);
    expect(isTrackable('/pricing', { nav: nav({ webdriver: true }), host: 'site.example.com' })).toBe(false);
  });

  describe('sending', () => {
    beforeEach(() => {
      resetAnalyticsForTests();
      vi.stubGlobal('location', { hostname: 'site.example.com', search: '?utm_source=news&secret=abc' });
      vi.stubGlobal('navigator', { sendBeacon: vi.fn(() => true), doNotTrack: null });
    });
    afterEach(() => vi.unstubAllGlobals());

    it('sends the page and campaign tags only, nothing else from the address', async () => {
      expect(trackPageView('/pricing')).toBe(true);
      const [, blob] = navigator.sendBeacon.mock.calls[0];
      const body = JSON.parse(await blob.text());
      expect(body).toMatchObject({ type: 'view', path: '/pricing', utmSource: 'news' });
      expect(JSON.stringify(body)).not.toMatch(/secret|abc/);
    });

    it('does not send twice for the same page, and sends nothing for the Site Owner', () => {
      expect(trackPageView('/pricing')).toBe(true);
      expect(trackPageView('/pricing')).toBe(false);
      resetAnalyticsForTests();
      expect(trackPageView('/about', { isSiteOwner: true })).toBe(false);
      expect(navigator.sendBeacon).toHaveBeenCalledTimes(1);
    });
  });
});
