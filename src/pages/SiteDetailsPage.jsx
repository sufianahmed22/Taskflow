import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Code2, CheckCircle2, AlertTriangle, ExternalLink } from 'lucide-react';
import api from '../api/axios';
import SEO from '../components/common/SEO';
import { Button, Input } from '../components/ui';
import { SITE_TEXT as T } from '../content/labels';

const EMPTY = { name: '', title: '', bio: '', skills: '', github: '', linkedin: '', portfolio: '', email: '', availability: '', location: '' };

const fromProfile = (p = {}) => ({
  name: p.name || '',
  title: p.title || '',
  bio: p.bio || '',
  skills: Array.isArray(p.skills) ? p.skills.join(', ') : p.skills || '',
  github: p.github || '',
  linkedin: p.linkedin || '',
  portfolio: p.portfolio || '',
  email: p.email || '',
  availability: p.availability || '',
  location: p.location || '',
});

// The Site Owner's page: edit the developer details shown on the Home and About pages.
export default function SiteDetailsPage() {
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let alive = true;
    api
      .get('/developer/profile')
      .then((res) => alive && setForm(fromProfile(res.data.data.profile)))
      .catch(() => alive && setError(T.loadFailed))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const set = (key) => (e) => {
    setSaved(false);
    setForm((f) => ({ ...f, [key]: e.target.value }));
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      const payload = { ...form, skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean) };
      const res = await api.put('/developer/profile', payload);
      setForm(fromProfile(res.data.data.profile));
      setSaved(true);
    } catch (err) {
      setError(err.response?.data?.message || T.saveFailed);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6" data-testid="site-details">
      <SEO title={`${T.title} | TaskFlow`} description={T.intro} />
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">
            <Code2 className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">{T.title}</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{T.intro}</p>
          </div>
        </div>
        <Link
          to="/about"
          className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
          {T.viewAbout}
        </Link>
      </div>

      <form onSubmit={save} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4 shadow-2xs" aria-busy={loading}>
        {saved && (
          <div role="status" className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-sm font-semibold">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            {T.saved}
          </div>
        )}
        {error && (
          <div role="alert" className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-sm font-semibold">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input label={T.name} value={form.name} onChange={set('name')} required disabled={loading} />
          <Input label={T.role} value={form.title} onChange={set('title')} required disabled={loading} />
        </div>

        <div>
          <label htmlFor="site-bio" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 tracking-wide mb-1.5">{T.bio}</label>
          <textarea
            id="site-bio"
            rows={4}
            value={form.bio}
            onChange={set('bio')}
            maxLength={1000}
            disabled={loading}
            className="w-full text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
          />
        </div>

        <Input label={T.skills} helperText={T.skillsHelp} value={form.skills} onChange={set('skills')} disabled={loading} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input label={T.github} value={form.github} onChange={set('github')} placeholder="https://github.com/your-name" disabled={loading} />
          <Input label={T.linkedin} value={form.linkedin} onChange={set('linkedin')} placeholder="https://linkedin.com/in/your-name" disabled={loading} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input label={T.website} value={form.portfolio} onChange={set('portfolio')} placeholder="https://your-site.com" disabled={loading} />
          <Input label={T.email} value={form.email} onChange={set('email')} placeholder="you@example.com" disabled={loading} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input label={T.availability} value={form.availability} onChange={set('availability')} disabled={loading} />
          <Input label={T.location} value={form.location} onChange={set('location')} disabled={loading} />
        </div>

        <div className="flex justify-end pt-1">
          <Button type="submit" isLoading={saving} disabled={loading} className="min-h-[44px] px-6">
            {T.save}
          </Button>
        </div>
      </form>
    </div>
  );
}
