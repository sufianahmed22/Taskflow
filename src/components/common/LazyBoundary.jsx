import React, { Component, Suspense } from 'react';
import { useLocation } from 'react-router-dom';
import { isChunkLoadError } from '../../utils/lazyPage';
import { LOADING_TEXT as T } from '../../content/labels';

export function PageLoading() {
  return (
    <div role="status" aria-live="polite" className="flex items-center justify-center gap-3 min-h-[70vh] text-sm font-semibold text-slate-600 dark:text-slate-300">
      <span aria-hidden="true" className="w-5 h-5 rounded-full border-2 border-indigo-200 border-t-indigo-600 animate-spin motion-reduce:animate-none dark:border-indigo-800" />
      {T.page}
    </div>
  );
}

class Catcher extends Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (!isChunkLoadError(error)) throw error; // not ours: let it reach the browser as before
    return (
      <div role="alert" className="max-w-md mx-auto text-center py-20 px-4">
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">{T.updateTitle}</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{T.updateText}</p>
        <button type="button" onClick={() => window.location.reload()} className="mt-5 min-h-[44px] px-5 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700">{T.reload}</button>
      </div>
    );
  }
}

// Wrap the place where pages appear: shows a small loader while a page file is fetched, and a reload prompt if it cannot be
export default function LazyBoundary({ children }) {
  const { pathname } = useLocation();
  return (
    <Catcher key={pathname}>
      <Suspense fallback={<PageLoading />}>{children}</Suspense>
    </Catcher>
  );
}
