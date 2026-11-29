import { useContext } from 'react';
import { ThemeContext } from '../context/themeContextValue';

export default function ThemeToggle() {
  const context = useContext(ThemeContext);
  const dark = context?.theme === 'dark';

  return (
    <button
      type="button"
      onClick={context?.toggleTheme}
      className="theme-toggle"
      aria-label="Toggle Theme"
      aria-pressed={dark}
      title={dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
    >
      <i className={`fa-solid ${dark ? 'fa-sun' : 'fa-moon'}`} aria-hidden="true" />
    </button>
  );
}
