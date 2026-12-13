/** Idiomas de la interfaz y de las traducciones de ayuda (S10). Sin dependencias para el arranque. */
export const LOCALES = ['en', 'es', 'zh', 'tl', 'vi'] as const;
export type Locale = (typeof LOCALES)[number];
export const TRANSLATION_LOCALES = ['es', 'zh', 'tl', 'vi'] as const;
