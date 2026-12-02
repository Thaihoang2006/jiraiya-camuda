import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { TRANSLATIONS } from '../i18n/translations';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => localStorage.getItem('teamflow_lang') || 'vi');

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem('teamflow_lang', lang);
  }, [lang]);

  const setLanguage = useCallback((nextLang) => {
    if (TRANSLATIONS[nextLang]) {
      setLangState(nextLang);
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLangState(prev => (prev === 'vi' ? 'en' : 'vi'));
  }, []);

  const t = useCallback((key) => {
    const dict = TRANSLATIONS[lang] || TRANSLATIONS.vi;
    return dict[key] || key;
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, isEn: lang === 'en', setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
