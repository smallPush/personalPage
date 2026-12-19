import { useTranslation } from 'react-i18next';

const languages = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'es', label: 'ES', name: 'Español' },
  { code: 'ca', label: 'CA', name: 'Català' },
];

export default function LanguageSelector() {
  const { t, i18n } = useTranslation();
  const current = i18n.language?.split('-')[0];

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
          onClick={() => i18n.changeLanguage(code)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
