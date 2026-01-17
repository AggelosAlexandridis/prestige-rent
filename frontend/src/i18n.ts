import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './translations/en.json';
import eng from './translations/eng.json';

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    el: { translation: eng },
  },
  lng: 'el',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
