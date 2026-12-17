import { useEffect } from 'react';

const DEFAULT_TITLE = 'TaskFlow — Collaborative Project Management';
const DEFAULT_DESC = 'Streamline deliverables with task boards, 24-hour gamified deadlines, and time tracking.';
const DEFAULT_KEYWORDS = 'taskflow, project management, task board, time tracker';

// Screens a search engine should never list: they need a sign-in, or carry a one-time link
const PRIVATE_PREFIXES = [
  '/dashboard', '/projects', '/tasks', '/reports', '/activity', '/members', '/feedback', '/leaderboard',
  '/settings', '/admin', '/site', '/billing', '/join', '/reset-password', '/verify-email', '/unsubscribe', '/forgot-password',
];

export function isPrivatePath(pathname = '') {
  return PRIVATE_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

// Finds a tag in <head> (or makes it) and sets one attribute
function setTag(selector, create, attr, value) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(create.tag);
    Object.entries(create.attrs).forEach(([k, v]) => el.setAttribute(k, v));
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
  return el;
}

const meta = (name, value) => setTag(`meta[name="${name}"]`, { tag: 'meta', attrs: { name } }, 'content', value);
const prop = (property, value) => setTag(`meta[property="${property}"]`, { tag: 'meta', attrs: { property } }, 'content', value);

/**
 * Sets the title, description, canonical address, share-card tags (Open Graph / Twitter) and, for private
 * screens, "noindex". Optional `jsonLd` adds a structured-data block for this page only.
 * Search engines that run JavaScript (Google, Bing) read these; the plain index.html covers the rest.
 */
export const SEO = ({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESC,
  keywords = DEFAULT_KEYWORDS,
  noindex,
  image,
  jsonLd,
}) => {
  const formattedTitle = title ? (title.includes('TaskFlow') ? title : `${title} | TaskFlow`) : 'TaskFlow';

  // Set the title straight away so the tab is right even before effects run
  if (typeof document !== 'undefined') document.title = formattedTitle;

  const jsonLdText = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    document.title = formattedTitle;
    const { origin, pathname } = window.location;
    const url = `${origin}${pathname === '/' ? '/' : pathname.replace(/\/+$/, '')}`;
    const hide = noindex ?? isPrivatePath(pathname);
    const img = image ? (image.startsWith('http') ? image : `${origin}${image}`) : `${origin}/og-image.png`;

    meta('description', description);
    meta('keywords', keywords);
    meta('title', formattedTitle);
    meta('robots', hide ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');
    setTag('link[rel="canonical"]', { tag: 'link', attrs: { rel: 'canonical' } }, 'href', url);

    prop('og:title', formattedTitle);
    prop('og:description', description);
    prop('og:url', url);
    prop('og:image', img);
    meta('twitter:title', formattedTitle);
    meta('twitter:description', description);
    meta('twitter:url', url);
    meta('twitter:image', img);

    let script = null;
    if (jsonLdText) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-page-seo', '');
      script.textContent = jsonLdText;
      document.head.appendChild(script);
    }
    return () => {
      if (script) script.remove();
    };
  }, [formattedTitle, description, keywords, noindex, image, jsonLdText]);

  return null;
};

export default SEO;
