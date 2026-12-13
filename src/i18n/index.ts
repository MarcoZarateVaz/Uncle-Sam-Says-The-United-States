import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import es from './locales/es.json';
import zh from './locales/zh.json';
import tl from './locales/tl.json';
import vi from './locales/vi.json';
import { LOCALES, type Locale } from '../content/schema.ts';

/** Nombre de cada idioma en su propio idioma (S10: el selector nunca se traduce). */
export const LOCALE_NAMES: Record<Locale, string> = {
  en: 'English',
  es: 'Español',
  zh: '简体中文',
  tl: 'Tagalog',
  vi: 'Tiếng Việt',
};

/** Etiqueta BCP 47 para el atributo lang del documento. */
export const LOCALE_TAGS: Record<Locale, string> = { en: 'en', es: 'es', zh: 'zh-Hans', tl: 'tl', vi: 'vi' };

const STORAGE_KEY = 'uss.locale';

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

/** Primer idioma del dispositivo compatible; inglés si ninguno (S10). */
export function detectLocale(languages: readonly string[]): Locale {
  for (const lang of languages) {
    const base = lang.toLowerCase().split('-')[0];
    if (base === 'fil') return 'tl';
    if (isLocale(base)) return base;
  }
  return 'en';
}

export function storedLocale(): Locale | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return isLocale(v) ? v : null;
  } catch {
    return null;
  }
}

export function applyLocale(locale: Locale): void {
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // Almacenamiento no disponible: el idioma sigue aplicado en esta sesión.
  }
  document.documentElement.lang = LOCALE_TAGS[locale];
  void i18n.changeLanguage(locale);
}

const initial = storedLocale() ?? detectLocale(typeof navigator === 'undefined' ? [] : navigator.languages ?? []);

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, es: { translation: es }, zh: { translation: zh }, tl: { translation: tl }, vi: { translation: vi } },
  lng: initial,
  fallbackLng: 'en',
  supportedLngs: [...LOCALES],
  interpolation: { escapeValue: false },
  returnNull: false,
});
if (typeof document !== 'undefined') document.documentElement.lang = LOCALE_TAGS[initial];

export function currentLocale(): Locale {
  return isLocale(i18n.language) ? i18n.language : 'en';
}

export default i18n;
