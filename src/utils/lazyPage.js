import { lazy } from 'react';

// Errors a browser gives when a file of the site cannot be fetched (usually: the site was updated while the tab was open)
export const isChunkLoadError = (err) => {
  const text = `${err?.name || ''} ${err?.message || ''}`;
  return /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk .* failed/i.test(text);
};

const RELOAD_KEY = 'taskflow_chunk_reload_at';
const recentlyReloaded = () => {
  try { return Date.now() - Number(sessionStorage.getItem(RELOAD_KEY) || 0) < 30000; } catch { return true; }
};
const markReloaded = () => { try { sessionStorage.setItem(RELOAD_KEY, String(Date.now())); } catch { /* optional */ } };

// Like React.lazy, but if the file is gone after a new deploy the page reloads once by itself.
// If that does not help (or storage is blocked) the error reaches LazyBoundary, which shows a "Reload" button.
export const lazyPage = (factory) =>
  lazy(() =>
    factory().catch((err) => {
      if (isChunkLoadError(err) && !recentlyReloaded()) {
        markReloaded();
        window.location.reload();
        return new Promise(() => {}); // wait for the reload
      }
      throw err;
    })
  );
