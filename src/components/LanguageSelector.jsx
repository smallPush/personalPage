import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { localizePath } from '../utils/localePath';

const languages = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'es', label: 'ES', name: 'Español' },
  { code: 'ca', label: 'CA', name: 'Català' },
];

export default function LanguageSelector() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const current = i18n.language?.split('-')[0];

  function handleSelect(code) {
    i18n.changeLanguage(code);
    const target = localizePath(`${location.pathname}${location.search}${location.hash}`, code);
    const currentUrl = `${location.pathname}${location.search}${location.hash}`;
    if (target !== currentUrl) {
      navigate(target);
    }
  }

  return (
    <div
      className="language-selector"
      role="group"
      aria-label={t('a11y.languageSelector', 'Language selector')}
    >
      {languages.map(({ code, label, name }) => (
        <button
          type="button"
          key={code}
          lang={code}
          aria-label={name}
          aria-pressed={current === code}
          onClick={() => handleSelect(code)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
