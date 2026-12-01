// Guards dark mode: a light-only colour class must have a `dark:` partner in the same class string,
// otherwise it shows as a white card / dark text on the dark-blue page.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const SRC = path.resolve(__dirname);
const SKIP_DIR = new Set(['node_modules', 'content', 'demo']);
// Intentionally fixed colours (solid dark/coloured panels, banners, QR code, print-only):
const ALLOW = [
  /bg-white text-slate-900 hover:bg-slate-100 font-bold/, // demo banner button on a dark bar
  /bg-white p-3 rounded-xl border border-slate-200/, // QR code needs a white background to scan
  /bg-amber-500 text-black/, // connection banner (solid amber)
  /bg-amber-400 text-slate-900/, // solid amber badge
];

function walk(dir, out = []) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    if (f.isDirectory()) {
      if (!SKIP_DIR.has(f.name)) walk(path.join(dir, f.name), out);
    } else if (f.name.endsWith('.jsx') && !f.name.includes('.test.')) out.push(path.join(dir, f.name));
  }
  return out;
}

// split a source line into pieces that can hold class names
const PIECE = /["'`]|\$\{|\}|\{/;

describe('dark mode: no light-only colours', () => {
  it('every bg-white / text-black / text-slate-700..900 has a dark: partner', () => {
    const bad = [];
    for (const file of walk(SRC)) {
      fs.readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
        for (const piece of line.split(PIECE)) {
          if (!/(^|\s)(bg-white|text-black|text-slate-(700|800|900))(\s|$)/.test(piece)) continue;
          if (/(^|\s)bg-(amber|rose|red|emerald|indigo|blue|purple|violet|sky|orange|yellow|teal|cyan|pink)-(200|300|400|500|600|700|800|900)(\s|$)/.test(piece)) continue; // solid colour panel
          if (ALLOW.some((re) => re.test(piece))) continue;
          if (!/dark:/.test(piece)) bad.push(`${path.relative(SRC, file)}:${i + 1}  ${piece.trim().slice(0, 100)}`);
        }
      });
    }
    expect(bad).toEqual([]);
  });
});
