import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { translations } from './context/LanguageContext';

const resources = {
  en: { translation: translations.en },
  hi: { translation: translations.hi },
  mr: { translation: translations.mr }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('ns_lang') || 'en', // default language
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false // react already safes from xss
    }
  });

export default i18n;
