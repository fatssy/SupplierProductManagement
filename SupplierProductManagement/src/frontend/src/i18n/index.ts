import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import en from './locales/en.json';
import tr from './locales/tr.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      tr: { translation: tr },
    },
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    detection: {
      // navigator (tarayıcı dili) her zaman ilk öncelik
      order: ['navigator', 'htmlTag'],
      // localStorage cache'i kapatıyoruz — tarayıcı dili her zaman geçerli olsun
      caches: [],
    },
  });

/**
 * Tarayıcı dili değiştiğinde (Chrome/Firefox dil ayarları güncellendiğinde)
 * window 'languagechange' event'ini tetikler. Bu listener sayesinde uygulama
 * yeniden yüklenmeden dili otomatik olarak günceller.
 */
if (typeof window !== 'undefined') {
  const handleLanguageChange = () => {
    const browserLang = navigator.language.split('-')[0]; // 'tr-TR' -> 'tr'
    const supportedLangs = ['en', 'tr'];
    const newLang = supportedLangs.includes(browserLang) ? browserLang : 'en';
    if (i18n.language !== newLang) {
      i18n.changeLanguage(newLang);
    }
  };

  window.addEventListener('languagechange', handleLanguageChange);
}

export default i18n;
