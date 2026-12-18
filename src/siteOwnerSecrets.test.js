import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const SRC = path.resolve(__dirname);

const walk = (dir, out = []) => {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    if (f.isDirectory()) {
      if (f.name !== 'node_modules') walk(path.join(dir, f.name), out);
    } else if (/\.(jsx?|json)$/.test(f.name)) out.push(path.join(dir, f.name));
  }
  return out;
};

describe('Site Owner: nothing secret in the browser code, and the old editor is gone', () => {
  it('no file mentions the Site Owner password setting', () => {
    const hits = walk(SRC)
      .filter((f) => !f.endsWith('siteOwnerSecrets.test.js'))
      .filter((f) => /SITE_OWNER_PASSWORD|SITE_OWNER_SYNC_PASSWORD/.test(fs.readFileSync(f, 'utf8')))
      .map((f) => path.relative(SRC, f));
    expect(hits).toEqual([]);
  });

  it('the login page has no Site Owner or SuperAdmin card and no Site Owner email setting', () => {
    const text = fs.readFileSync(path.join(SRC, 'pages/LoginPage.jsx'), 'utf8');
    expect(text).not.toMatch(/roleId: 'siteowner'|roleId: 'superadmin'|siteOwnerEmailHint|superadmin@taskflow/);
    expect(fs.readFileSync(path.join(SRC, 'config/demoAccounts.js'), 'utf8')).not.toMatch(/SITE_OWNER/);
  });

  it('the SuperAdmin dashboard no longer edits the developer details', () => {
    const dash = fs.readFileSync(path.join(SRC, 'pages/DashboardPage.jsx'), 'utf8');
    expect(dash).not.toMatch(/developer\/profile/);
    expect(dash).not.toMatch(/Edit Developer Profile/);
  });

  it('only the Website details page saves the developer details', () => {
    const writers = walk(SRC)
      .filter((f) => /\.jsx?$/.test(f) && !/\.test\./.test(f))
      .filter((f) => /api\.put\(\s*['"`]\/developer\/profile/.test(fs.readFileSync(f, 'utf8')))
      .map((f) => path.relative(SRC, f).replace(/\\/g, '/'));
    expect(writers).toEqual(['pages/SiteDetailsPage.jsx']);
  });
});
