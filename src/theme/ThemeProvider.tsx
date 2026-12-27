import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ThemeContext, type Theme } from './context';
import { THEME_KEY, applyTheme, readStoredTheme } from './storage';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => readStoredTheme());
  useEffect(() => {
    const applyGlass = () => {
      try {
        const p = JSON.parse(localStorage.getItem('doba-glass-preferences') || '{}');
        const root = document.documentElement;
        root.style.setProperty('--user-glass-blur', String(Math.min(32, Math.max(4, Number(p.blur) || 18)) + 'px'));
        root.style.setProperty('--user-glass-opacity', String(Math.min(95, Math.max(35, Number(p.opacity) || 82)) / 100));
        root.style.setProperty('--user-glass-saturation', String(Math.min(200, Math.max(80, Number(p.saturation) || 150)) / 100));
        root.style.setProperty('--user-glass-radius', String(Math.min(36, Math.max(8, Number(p.radius) || 24)) + 'px'));
      } catch { /* retain CSS defaults */ }
    };
    applyGlass();
    window.addEventListener('doba-glass-preferences', applyGlass);
    return () => window.removeEventListener('doba-glass-preferences', applyGlass);
  }, []);

  const setTheme = useCallback((next: Theme) => {
    applyTheme(next);
    setThemeState(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);

  const toggle = useCallback(() => setTheme(theme === 'dark' ? 'light' : 'dark'), [theme, setTheme]);
  const value = useMemo(() => ({ theme, setTheme, toggle }), [theme, setTheme, toggle]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
