import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';


// Puts the real website address into index.html (sitemap.xml and robots.txt are plain files in public/)
function siteFiles(siteUrl, apiOrigin) {
  return {
    name: 'taskflow-site-files',
    transformIndexHtml: { order: 'pre', handler: (html) => html.replaceAll('%SITE_URL%', siteUrl).replace('%PRECONNECT%', apiOrigin ? `    <!-- Start the connection to the API early, so the first request is faster -->\n    <link rel="preconnect" href="${apiOrigin}" crossorigin />\n    <link rel="dns-prefetch" href="${apiOrigin}" />\n` : '') },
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
