import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { LocaleCode, LocaleOption } from '../types';
import { resolveAppAsset } from '../utils/urlRouter';

export const SUPPORTED_LOCALES: LocaleOption[] = [
  { code: 'en-US', shortLabel: 'EN', name: 'English (US/CA)', region: 'Americas', dir: 'ltr' },
  { code: 'en-GB', shortLabel: 'UK', name: 'English (UK/IE)', region: 'EMEA', dir: 'ltr' },
  { code: 'en-SG', shortLabel: 'SG', name: 'English (SG/AU)', region: 'APAC', dir: 'ltr' },
  { code: 'hi-IN', shortLabel: 'HI', name: 'हिन्दी (India)', region: 'APAC', dir: 'ltr' },
  { code: 'es-ES', shortLabel: 'ES', name: 'Español (España)', region: 'EMEA', dir: 'ltr' },
  { code: 'es-419', shortLabel: 'LA', name: 'Español (LatAm)', region: 'Americas', dir: 'ltr' },
  { code: 'ar-AE', shortLabel: 'AR', name: 'العربية (GCC)', region: 'EMEA', dir: 'rtl' },
  { code: 'de-DE', shortLabel: 'DE', name: 'Deutsch (DACH)', region: 'EMEA', dir: 'ltr' },
  { code: 'fr-FR', shortLabel: 'FR', name: 'Français', region: 'EMEA', dir: 'ltr' },
  { code: 'ja-JP', shortLabel: 'JA', name: '日本語', region: 'APAC', dir: 'ltr' },
  { code: 'pt-BR', shortLabel: 'PT', name: 'Português (BR)', region: 'Americas', dir: 'ltr' },
];

const LS_KEY = 'relystack_locale';
type Dictionary = Record<string, unknown>;
const dictCache = new Map<string, Dictionary>();

function normalizeLocale(raw: string | null | undefined): LocaleCode | null {
  if (!raw) return null;
  const trimmed = raw.trim().toLowerCase();
  const exact = SUPPORTED_LOCALES.find((l) => l.code.toLowerCase() === trimmed);
  if (exact) return exact.code;
  const prefix = trimmed.split('-')[0];
  const byPrefix = SUPPORTED_LOCALES.find((l) => l.code.toLowerCase().startsWith(`${prefix}-`));
  return byPrefix ? byPrefix.code : null;
}

function detectInitialLocale(): LocaleCode {
  if (typeof window === 'undefined') return 'en-US';
  try {
    const paramLang = new URLSearchParams(window.location.search).get('lang');
    const normParam = normalizeLocale(paramLang);
    if (normParam) return normParam;
    const saved = normalizeLocale(localStorage.getItem(LS_KEY));
    if (saved) return saved;
    const navLangs = navigator.languages || [navigator.language];
    for (const l of navLangs) {
      const hit = normalizeLocale(l);
      if (hit) return hit;
    }
  } catch {
    // ignore
  }
  return 'en-US';
}

function getNestedValue(obj: Dictionary | undefined, dotKey: string): string | undefined {
  if (!obj) return undefined;
  const parts = dotKey.split('.');
  let curr: unknown = obj;
  for (const part of parts) {
    if (!curr || typeof curr !== 'object') return undefined;
    curr = (curr as Record<string, unknown>)[part];
  }
  return typeof curr === 'string' && curr.trim() ? curr : undefined;
}

interface I18nContextValue {
  locale: LocaleCode;
  localeOption: LocaleOption;
  loading: boolean;
  setLocale: (code: LocaleCode) => void;
  t: (key: string, fallback: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<LocaleCode>(() => detectInitialLocale());
  const [activeDict, setActiveDict] = useState<Dictionary | undefined>(() => dictCache.get(locale));
  const [englishDict, setEnglishDict] = useState<Dictionary | undefined>(() => dictCache.get('en-US'));
  const [loading, setLoading] = useState(false);

  const loadDictionary = useCallback(async (code: LocaleCode) => {
    if (dictCache.has(code)) {
      return dictCache.get(code);
    }
    try {
      const res = await fetch(resolveAppAsset(`locales/${code}.json`));
      if (!res.ok) return undefined;
      const json = (await res.json()) as Dictionary;
      dictCache.set(code, json);
      return json;
    } catch {
      return undefined;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const opt = SUPPORTED_LOCALES.find((l) => l.code === locale) || SUPPORTED_LOCALES[0];
    document.documentElement.lang = opt.code;
    document.documentElement.dir = opt.dir;
    try {
      localStorage.setItem(LS_KEY, opt.code);
    } catch {
      // ignore
    }

    setLoading(true);
    Promise.all([
      loadDictionary(opt.code),
      opt.code !== 'en-US' ? loadDictionary('en-US') : Promise.resolve(undefined),
    ]).then(([target, enFallback]) => {
      if (cancelled) return;
      if (target) setActiveDict(target);
      if (opt.code === 'en-US' && target) setEnglishDict(target);
      else if (enFallback) setEnglishDict(enFallback);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [locale, loadDictionary]);

  const setLocale = useCallback((code: LocaleCode) => {
    setLocaleState(code);
  }, []);

  const localeOption = useMemo(
    () => SUPPORTED_LOCALES.find((l) => l.code === locale) || SUPPORTED_LOCALES[0],
    [locale],
  );

  const t = useCallback(
    (key: string, fallback: string) => {
      return getNestedValue(activeDict, key) || getNestedValue(englishDict, key) || fallback;
    },
    [activeDict, englishDict],
  );

  const value = useMemo<I18nContextValue>(
    () => ({ locale, localeOption, loading, setLocale, t }),
    [locale, localeOption, loading, setLocale, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
