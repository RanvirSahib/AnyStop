import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AppLang,
  formatMessage,
  TRANSLATIONS,
  TranslationKey,
} from '../i18n/translations';

const LANG_STORAGE_KEY = 'anystop_lang';
const PROFILE_STORAGE_KEY = 'ss_profile';

function isValidLang(value: unknown): value is AppLang {
  return value === 'en' || value === 'pa' || value === 'hi';
}

function readInitialLanguage(): AppLang {
  try {
    const direct = localStorage.getItem(LANG_STORAGE_KEY);
    if (isValidLang(direct)) return direct;

    const rawProfile = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (rawProfile) {
      const parsed = JSON.parse(rawProfile) as { lang?: unknown };
      if (isValidLang(parsed?.lang)) return parsed.lang;
    }
  } catch {
    // Ignore storage read failures
  }
  return 'en';
}

interface LanguageContextValue {
  lang: AppLang;
  setLang: (nextLang: AppLang) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => undefined,
  t: (key, vars) => formatMessage(TRANSLATIONS.en[key] ?? key, vars),
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [lang, setLangState] = useState<AppLang>(readInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
      const rawProfile = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (rawProfile) {
        const parsed = JSON.parse(rawProfile) as Record<string, unknown>;
        if (parsed && parsed.lang !== lang) {
          localStorage.setItem(
            PROFILE_STORAGE_KEY,
            JSON.stringify({ ...parsed, lang })
          );
        }
      }
    } catch {
      // Ignore storage write failures
    }
  }, [lang]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === LANG_STORAGE_KEY && isValidLang(event.newValue)) {
        setLangState(event.newValue);
      } else if (event.key === PROFILE_STORAGE_KEY && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue) as { lang?: unknown };
          if (isValidLang(parsed?.lang)) {
            setLangState(parsed.lang);
          }
        } catch {
          // Ignore malformed JSON
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const setLang = useCallback((nextLang: AppLang) => {
    setLangState(nextLang);
  }, []);

  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>) => {
      const table = TRANSLATIONS[lang] ?? TRANSLATIONS.en;
      const template = table[key] ?? TRANSLATIONS.en[key] ?? key;
      return formatMessage(template, vars);
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
