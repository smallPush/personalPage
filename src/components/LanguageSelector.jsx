import { useTranslation } from 'react-i18next';

const languages = ['en', 'es', 'ca'];

export default function LanguageSelector() {
    const { i18n } = useTranslation();
    const current = i18n.language?.split('-')[0];

    return (
        <div className="language-selector">
            {languages.map((language) => (
                <button
                    type="button"
                    key={language}
                    aria-pressed={current === language}
                    onClick={() => i18n.changeLanguage(language)}
                >
                    {language.toUpperCase()}
                </button>
            ))}
        </div>
    );
}
