import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { translateTexts, getTranslationLookup } from '../api.js';

const LanguageContext = createContext(null);

const CHUNK_SIZE = 100;

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState('en');
  const [translations, setTranslations] = useState({});

  // manual translation variables
  const [dbTranslations, setDbTranslations] = useState({});
  const dbRequested = useRef(new Set());

  useEffect(() => {
    if (lang === 'en' || dbRequested.current.has(lang)) return;
    dbRequested.current.add(lang);
    getTranslationLookup(lang)
      .then((map) => setDbTranslations((prev) => ({ ...prev, [lang]: map })))
      .catch((err) => {
        console.error('Could not load database translations:', err);
        // An empty map lets everything fall back to Google Translate.
        setDbTranslations((prev) => ({ ...prev, [lang]: {} }));
      });
  }, [lang]);

  const requested = useRef(new Set());
  const pending = useRef([]);
  const timer = useRef(null);

  // send everything queued since the last flush
  const flush = useCallback(async (targetLang) => {
    const batch = pending.current;
    pending.current = [];
    for (let i = 0; i < batch.length; i += CHUNK_SIZE) {
      const chunk = batch.slice(i, i + CHUNK_SIZE);
      try {
        const result = await translateTexts(chunk, targetLang);
        setTranslations((prev) => ({
          ...prev,
          [targetLang]: {
            ...prev[targetLang],
            ...Object.fromEntries(chunk.map((s, j) => [s, result[j]])),
          },
        }));
      } catch (err) {
        console.error('Translation failed:', err);
        // allow a retry on the next render
        chunk.forEach((s) => requested.current.delete(`${targetLang}|${s}`));
      }
    }
  }, []);

  // returns the translation if we have it, otherwise the original text
  const t = useCallback(
    (text) => {
      if (lang === 'en' || !text) return text;

      // database translations take priority
      const db = dbTranslations[lang];
      if (db === undefined) return text;
      if (db[text]) return db[text];

      // google translate api
      const cached = translations[lang]?.[text];
      if (cached) return cached;

      const key = `${lang}|${text}`;
      if (!requested.current.has(key)) {
        requested.current.add(key);
        pending.current.push(text);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => flush(lang), 50);
      }
      return text;
    },
    [lang, translations, dbTranslations, flush]
  );

  const toggleLang = () => setLang((prev) => (prev === 'en' ? 'es' : 'en'));

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside a LanguageProvider');
  return ctx;
}