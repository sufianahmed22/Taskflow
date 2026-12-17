import { describe, it, expect, afterEach } from 'vitest';
import { render } from '@testing-library/react';
import SEO, { isPrivatePath } from './SEO';

const robots = () => document.head.querySelector('meta[name="robots"]')?.getAttribute('content');
const canonical = () => document.head.querySelector('link[rel="canonical"]')?.getAttribute('href');

afterEach(() => window.history.pushState({}, '', '/'));

describe('SEO', () => {
  it('lists public pages and sets a canonical address and share tags', () => {
    window.history.pushState({}, '', '/pricing/');
    render(<SEO title="Pricing" description="Plans" />);
    expect(robots()).toMatch(/^index/);
    expect(canonical()).toBe(`${window.location.origin}/pricing`);
    expect(document.head.querySelector('meta[property="og:title"]').getAttribute('content')).toBe('Pricing | TaskFlow');
    expect(document.title).toBe('Pricing | TaskFlow');
  });

  it('hides private screens from search engines', () => {
    window.history.pushState({}, '', '/billing/success');
    render(<SEO title="Done" />);
    expect(robots()).toBe('noindex, nofollow');
  });

  it('adds page structured data and removes it again', () => {
    const { unmount } = render(<SEO title="X" jsonLd={{ '@type': 'WebPage' }} />);
    expect(document.head.querySelector('script[data-page-seo]')).not.toBeNull();
    unmount();
    expect(document.head.querySelector('script[data-page-seo]')).toBeNull();
  });

  it('knows which paths are private', () => {
    expect(isPrivatePath('/dashboard')).toBe(true);
    expect(isPrivatePath('/projects/abc')).toBe(true);
    expect(isPrivatePath('/pricing')).toBe(false);
    expect(isPrivatePath('/')).toBe(false);
  });
});
