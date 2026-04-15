import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import en from '../locales/en';
import ar from '../locales/ar';
import fr from '../locales/fr';
import es from '../locales/es';

const LOCALES = { en, ar, fr, es };

const RTL_LANGS = ['ar'];

const LANGUAGE_NAMES = {
  en: { label: 'English', flag: '🇬🇧' },
  ar: { label: 'العربية', flag: '🇸🇦' },
  fr: { label: 'Français', flag: '🇫🇷' },
  es: { label: 'Español', flag: '🇪🇸' },
};

const LanguageContext = createContext(null);

/**
 * Simple interpolation: t('deleteBoardConfirm', { title: 'My Board' })
 * replaces {title} in the string with 'My Board'.
 */
function interpolate(str, vars) {
  if (!vars || typeof str !== 'string') return str;
  return str.replace(/\{(\w+)\}/g, (_, key) => (key in vars ? vars[key] : `{${key}}`));
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    const saved = localStorage.getItem('lang');
    if (saved && LOCALES[saved]) return saved;
    const browser = navigator.language.slice(0, 2).toLowerCase();
    return LOCALES[browser] ? browser : 'en';
  });

  const isRTL = RTL_LANGS.includes(lang);

  useEffect(() => {
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang, isRTL]);

  const setLang = useCallback((code) => {
    if (!LOCALES[code]) return;
    localStorage.setItem('lang', code);
    setLangState(code);
  }, []);

  const t = useCallback(
    (key, vars) => {
      const str = LOCALES[lang]?.[key] ?? LOCALES['en']?.[key] ?? key;
      return interpolate(str, vars);
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, isRTL, LANGUAGE_NAMES }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
