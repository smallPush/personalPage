import { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { ThemeContext } from '../context/themeContextValue';

export default function ThemeToggle() {
  const { t } = useTranslation();
  const context = useContext(ThemeContext);
  const dark = context?.theme === 'dark';
  const label = dark
    ? t('a11y.switchToLight', 'Switch to light mode')
    : t('a11y.switchToDark', 'Switch to dark mode');

  return (
    <button
      type="button"
      onClick={context?.toggleTheme}
      className="theme-toggle"
      aria-label={label}
      aria-pressed={dark}
      title={label}
    >
      <i className={`fa-solid ${dark ? 'fa-sun' : 'fa-moon'}`} aria-hidden="true" />
    </button>
  );
}
