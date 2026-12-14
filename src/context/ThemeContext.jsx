import { createContext, useContext, useEffect, useState } from 'react';

// shared context so theme state doesnt have to be prop-drilled everywhere
const ThemeContext = createContext(undefined);

const THEME_STORAGE_KEY = 'requestbuddy_theme_pref';

function ThemeProvider(props) {
  // pass a callback to useState so localStorage is only read once on initial load
  const [theme, setThemeState] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light' || saved === 'system') {
        return saved;
      }
    } catch {
      // ignore if browser blocks localStorage
    }
    return 'dark';
  });

  const [isDark, setIsDark] = useState(true);

  // update <html class="dark"> whenever theme preference changes
  useEffect(() => {
    const root = document.documentElement;

    const applyTheme = (isDarkTheme) => {
      setIsDark(isDarkTheme);
      if (isDarkTheme) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    };

    if (theme === 'system') {
      // check OS dark mode setting and watch for live changes
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      applyTheme(mediaQuery.matches);

      const handler = (e) => applyTheme(e.matches);
      mediaQuery.addEventListener('change', handler);

      // cleanup listener when theme changes or component unmounts
      return () => mediaQuery.removeEventListener('change', handler);
    }

    applyTheme(theme === 'dark');
  }, [theme]);

  // save new theme both in state and localStorage
  const setTheme = (newTheme) => {
    setThemeState(newTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    } catch {
      // fail silently if storage quota full / blocked
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, isDark }}>
      {props.children}
    </ThemeContext.Provider>
  );
}

// helper hook so components can just call useTheme() directly
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

export default ThemeProvider;
