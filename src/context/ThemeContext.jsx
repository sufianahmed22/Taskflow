import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext(null);

export const THEME_KEY = 'taskflow_theme';
const META_COLOR = { light: '#f8fafc', dark: '#020617' };

// Storage can be blocked (private mode, strict settings): never let that crash the app.
const readSaved = () => {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
};
const writeSaved = (value) => {
  try {
    localStorage.setItem(THEME_KEY, value);
  } catch {
    /* the choice just won't be remembered */
  }
};

// Light unless the person chose dark. The device setting is deliberately ignored.
const normalize = (value) => (value === 'dark' ? 'dark' : 'light');

const applyTheme = (theme) => {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', META_COLOR[theme]);
};

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState(() => normalize(readSaved()));

  useEffect(() => {
    applyTheme(theme);
    writeSaved(theme);
  }, [theme]);

  // Another tab changed the theme: follow it.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === THEME_KEY) setThemeState(normalize(e.newValue));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toggleTheme = () => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const setTheme = (newTheme) => {
    if (newTheme === 'dark' || newTheme === 'light') {
      setThemeState(newTheme);
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark: theme === 'dark',
        toggleTheme,
        setTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
