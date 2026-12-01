import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Automatically and smoothly scrolls the window, document, and layout containers
 * to the top whenever a new page or route is opened.
 */
export default function ScrollToTop() {
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    // If navigating to an anchor link on the same or new page, scroll smoothly to target element
    if (hash) {
      const element = document.getElementById(hash.replace('#', ''));
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }

    // Smoothly scroll the window to the very top
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth',
    });

    // Also scroll document root and body in case browser delegates scrolling
    if (document.documentElement) {
      document.documentElement.scrollTo({
        top: 0,
        left: 0,
        behavior: 'smooth',
      });
    }

    if (document.body) {
      document.body.scrollTo({
        top: 0,
        left: 0,
        behavior: 'smooth',
      });
    }

    // Scroll any internal main container if rendered with its own overflow
    const mainElement = document.querySelector('main');
    if (mainElement) {
      mainElement.scrollTo({
        top: 0,
        left: 0,
        behavior: 'smooth',
      });
    }
  }, [pathname, search, hash]);

  return null;
}
