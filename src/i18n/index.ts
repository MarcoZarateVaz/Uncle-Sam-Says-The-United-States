import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import { LOCALES, type Locale } from '../content/locales.ts';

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

/** El inglés va en el arranque; los otros cuatro idiomas se cargan al elegirlos y quedan en la caché offline. */
const more: Record<Locale, () => Promise<{ default: object }>> = {
  en: () => import('./locales/en.more.json'),
  es: () => import('./locales/es.more.json'),
  zh: () => import('./locales/zh.more.json'),
  tl: () => import('./locales/tl.more.json'),
  vi: () => import('./locales/vi.more.json'),
};

/**
 * Textos de las pantallas de carga diferida (tienda, estadísticas, centro de práctica…) del idioma activo.
 * Las rutas diferidas esperan esta promesa para que ninguna clave se vea sin traducir (presupuesto de JS, S50).
 */
export async function featureStrings(): Promise<void> {
  const locale = currentLocale();
  if (i18n.hasResourceBundle(locale, 'features')) return;
  const mod = await more[locale]();
  i18n.addResourceBundle(locale, 'translation', mod.default, true, false);
  i18n.addResourceBundle(locale, 'features', {}, false, false);
}

const loaders: Record<Exclude<Locale, 'en'>, () => Promise<{ default: object }>> = {
  es: () => import('./locales/es.json'),
  zh: () => import('./locales/zh.json'),
  tl: () => import('./locales/tl.json'),
  vi: () => import('./locales/vi.json'),
};

async function ensureLoaded(locale: Locale): Promise<void> {
  if (locale === 'en' || i18n.hasResourceBundle(locale, 'translation')) return;
  const mod = await loaders[locale]();
  i18n.addResourceBundle(locale, 'translation', mod.default, true, true);
}

export async function applyLocale(locale: Locale): Promise<void> {
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // Almacenamiento no disponible: el idioma sigue aplicado en esta sesión.
  }
  await ensureLoaded(locale);
  if (i18n.hasResourceBundle(currentLocale(), 'features')) {
    // Si las pantallas diferidas ya estaban cargadas, el idioma nuevo necesita las suyas.
    const mod = await more[locale]();
    i18n.addResourceBundle(locale, 'translation', mod.default, true, false);
    i18n.addResourceBundle(locale, 'features', {}, false, false);
  }
  document.documentElement.lang = LOCALE_TAGS[locale];
  await i18n.changeLanguage(locale);
}

const initial = storedLocale() ?? detectLocale(typeof navigator === 'undefined' ? [] : (navigator.languages ?? []));

const initPromise = i18n.use(initReactI18next).init({
  resources: { en: { translation: en } },
  lng: 'en',
  fallbackLng: 'en',
  supportedLngs: [...LOCALES],
  interpolation: { escapeValue: false },
  returnNull: false,
});

/** Se espera antes del primer render para no mostrar un destello en inglés. */
export const i18nReady: Promise<void> = initPromise.then(async () => {
  await ensureLoaded(initial).catch(() => undefined);
  await i18n.changeLanguage(i18n.hasResourceBundle(initial, 'translation') ? initial : 'en');
  if (typeof document !== 'undefined') document.documentElement.lang = LOCALE_TAGS[currentLocale()];
});

export function currentLocale(): Locale {
  return isLocale(i18n.language) ? i18n.language : 'en';
}

export default i18n;
