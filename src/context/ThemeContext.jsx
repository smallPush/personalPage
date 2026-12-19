import React, { useState, useEffect } from 'react';
import { ThemeContext } from './themeContextValue';

function readStoredTheme() {
  if (typeof window === 'undefined') return 'light';
  try {
    return localStorage.getItem('app-theme') || 'light';
  } catch {
    return 'light';
  }
}

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(readStoredTheme);

  useEffect(() => {
    try {
      localStorage.setItem('app-theme', theme);
    } catch {
      // Keep theme working in memory when browser storage is unavailable.
    }
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
