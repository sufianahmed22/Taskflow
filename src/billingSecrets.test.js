// The browser must never contain a Stripe secret. Only the publishable TEST key may be used here.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const SRC = path.resolve(__dirname);
const ROOT = path.resolve(__dirname, '..');
const FORBIDDEN = [/sk_live/, /sk_test/, /whsec_/, /STRIPE_SECRET/, /STRIPE_WEBHOOK/, /pk_live/];

const walk = (dir, out = []) => {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) { if (f.name !== 'node_modules') walk(p, out); }
    else if (!/\.test\.[jt]sx?$/.test(f.name)) out.push(p);
  }
  return out;
};

describe('no Stripe secrets in the website code', () => {
  it('no source file, page or public file contains a secret key name or value', () => {
    const files = [...walk(SRC), path.join(ROOT, 'index.html'), ...(fs.existsSync(path.join(ROOT, 'public')) ? walk(path.join(ROOT, 'public')) : [])];
    const hits = [];
    for (const file of files) {
      if (!/\.(jsx?|html|json|css|txt|svg)$/.test(file)) continue;
      const text = fs.readFileSync(file, 'utf8');
      for (const re of FORBIDDEN) if (re.test(text)) hits.push(`${path.relative(ROOT, file)}: ${re}`);
    }
    expect(hits).toEqual([]);
  });
  it('the only Stripe key the site reads is the publishable one', () => {
    const text = fs.readFileSync(path.join(SRC, 'config', 'stripe.js'), 'utf8');
    expect(text).toMatch(/VITE_STRIPE_PUBLISHABLE_KEY/);
    expect(text).toMatch(/pk_test_/);
  });
});
