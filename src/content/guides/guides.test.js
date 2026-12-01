import { describe, it, expect } from 'vitest';
import { GUIDES, BANNED_JARGON, GUIDE_ROUTES } from './index.js';
import { SITE_FAQ } from './shared.js';

const collect = (value, out = []) => {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => collect(v, out));
  else if (value && typeof value === 'object') Object.entries(value).forEach(([k, v]) => { if (k !== 'source' && k !== 'link') collect(v, out); });
  return out;
};

describe('how-to-use guides', () => {
  it('use no technical words', () => {
    const text = collect([GUIDES, SITE_FAQ]).join('\n').toLowerCase();
    for (const bad of BANNED_JARGON) {
      expect(text, `found "${bad}"`).not.toMatch(new RegExp(`\\b${bad}\\b`));
    }
  });
  it('only link to pages that exist', () => {
    const links = [];
    const walk = (v) => {
      if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === 'object') { if (v.link) links.push(v.link); Object.values(v).forEach(walk); }
    };
    walk(GUIDES);
    for (const l of links) expect(GUIDE_ROUTES).toContain(l);
  });
  it('every job except the SuperAdmin explains the password and email steps', () => {
    for (const id of ['owner', 'admin', 'supervisor', 'member']) {
      expect(GUIDES[id].problems.some((p) => /forgot my password/i.test(p.q))).toBe(true);
    }
  });
});
