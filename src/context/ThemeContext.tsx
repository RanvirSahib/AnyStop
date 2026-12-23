import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { syncNativeStatusBar, hideNativeSplashScreen, triggerHaptic } from '../utils/nativeApp';

interface ThemeContextType {
  darkMode: boolean;
  toggleDarkMode: (e?: React.MouseEvent<HTMLButtonElement>) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('anystop_theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return true;
    }
  });

  const isTransitioningRef = useRef<boolean>(false);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = darkMode ? 'dark' : 'light';
    try {
      localStorage.setItem('anystop_theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
    syncNativeStatusBar(darkMode);
    hideNativeSplashScreen();
  }, [darkMode]);

  const toggleDarkMode = (_e?: React.MouseEvent<HTMLButtonElement>) => {
    if (isTransitioningRef.current) return;
    triggerHaptic();
    const nextDark = !darkMode;

    // Check for View Transition API support
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDarkMode(nextDark);
      return;
    }

    const docEl = document.documentElement;
    isTransitioningRef.current = true;
    docEl.classList.add('theme-transition-active', 'theme-clip-transition');

    const transition = document.startViewTransition(() => {
      // Update DOM theme synchronously inside View Transition callback before new snapshot is taken
      docEl.dataset.theme = nextDark ? 'dark' : 'light';
      flushSync(() => {
        setDarkMode(nextDark);
      });
    });

    const cleanup = () => {
      docEl.classList.remove('theme-transition-active', 'theme-clip-transition');
      isTransitioningRef.current = false;
    };

    transition.ready.then(() => {
      // Smooth diagonal wipe across viewport (left-to-right for Night, right-to-left for Day)
      const newClip = nextDark
        ? [
            'polygon(-25% 0%, 0% 0%, -25% 100%, -25% 100%)',
            'polygon(-25% 0%, 130% 0%, 105% 100%, -25% 100%)',
          ]
        : [
            'polygon(100% 0%, 125% 0%, 125% 100%, 125% 100%)',
            'polygon(-25% 0%, 125% 0%, 125% 100%, 0% 100%)',
          ];

      docEl.animate(
        {
          clipPath: newClip,
        },
        {
          duration: 520,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'forwards',
          pseudoElement: '::view-transition-new(root)',
        }
      );
    }).catch(cleanup);

    transition.finished.finally(cleanup);
  };

  return (
    <ThemeContext.Provider value={{ darkMode, toggleDarkMode }}>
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
