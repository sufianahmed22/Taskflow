import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';


// Public pages a search engine may list. Private screens (dashboard, billing, settings ...) are left out on purpose
const PUBLIC_PAGES = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/pricing', priority: '0.9', changefreq: 'monthly' },
  { path: '/about', priority: '0.7', changefreq: 'monthly' },
  { path: '/how-to-use', priority: '0.7', changefreq: 'monthly' },
  { path: '/register', priority: '0.6', changefreq: 'yearly' },
  { path: '/login', priority: '0.4', changefreq: 'yearly' },
  { path: '/privacy', priority: '0.3', changefreq: 'yearly' },
  { path: '/terms', priority: '0.3', changefreq: 'yearly' },
];
const PRIVATE_PATHS = ['/api/', '/dashboard', '/projects', '/tasks', '/members', '/reports', '/settings', '/billing', '/site', '/admin', '/activity', '/feedback', '/leaderboard', '/forgot-password', '/join', '/reset-password', '/verify-email', '/unsubscribe'];

// Puts the real website address into index.html and writes sitemap.xml + robots.txt for it at build time
function siteFiles(siteUrl, apiOrigin) {
  return {
    name: 'taskflow-site-files',
    transformIndexHtml: { order: 'pre', handler: (html) => html.replaceAll('%SITE_URL%', siteUrl).replace('%PRECONNECT%', apiOrigin ? `    <!-- Start the connection to the API early, so the first request is faster -->\n    <link rel="preconnect" href="${apiOrigin}" crossorigin />\n    <link rel="dns-prefetch" href="${apiOrigin}" />\n` : '') },
    generateBundle() {
      const day = new Date().toISOString().slice(0, 10);
      const urls = PUBLIC_PAGES.map((p) => `  <url>\n    <loc>${siteUrl}${p.path === '/' ? '/' : p.path}</loc>\n    <lastmod>${day}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>`).join('\n');
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n` });
      const robots = ['User-agent: *', 'Allow: /', ...PRIVATE_PATHS.map((p) => `Disallow: ${p}`), '', `Sitemap: ${siteUrl}/sitemap.xml`, ''].join('\n');
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // The public address of the website (no trailing slash). Set VITE_SITE_URL in the Netlify settings
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const siteUrl = (env.VITE_SITE_URL || process.env.VITE_SITE_URL || 'https://taskflow.dev').replace(/\/+$/, '');
  let apiOrigin = '';
  try { apiOrigin = new URL(env.VITE_API_BASE_URL || process.env.VITE_API_BASE_URL || '').origin; } catch { /* relative or not set: nothing to preconnect */ }
  return {
  plugins: [react(), tailwindcss(), siteFiles(siteUrl, apiOrigin)],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
  },
  build: {
    rollupOptions: {
      output: {
        // Groups are tried from the highest priority down, so React lands in "vendor" even when other libraries share it
        codeSplitting: {
          groups: [
            // React itself and the router: needed by every page, cached for a long time
            { name: 'vendor', test: /[\\/]node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom)[\\/]/, priority: 30 },
            // Only the pages that use these download them
            { name: 'recharts', test: /[\\/]node_modules[\\/](recharts|d3-[^\\/]+|victory-vendor|decimal\.js-light|es-toolkit|immer|reselect|redux|react-redux|@reduxjs)[\\/]/, priority: 20 },
            { name: 'dndkit', test: /[\\/]node_modules[\\/]@dnd-kit[\\/]/, priority: 10 },
          ],
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },
};
});
