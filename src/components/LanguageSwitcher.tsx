import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LOCALES, type Locale } from '../content/locales.ts';
import { applyLocale, LOCALE_NAMES, LOCALE_TAGS } from '../i18n/index.ts';
import { savePreferences } from '../services/profile.ts';
import { useLocale } from '../app/data.ts';
import { IconCheck, IconGlobe } from './Icons.tsx';
import { Sheet } from './Sheet.tsx';

export async function changeLocale(locale: Locale): Promise<void> {
  await applyLocale(locale);
  await savePreferences({ locale }, locale);
}

export function LanguageList({ onDone }: { onDone?: () => void }) {
  const { t } = useTranslation();
  const current = useLocale();
  return (
    <ul className="list" aria-label={t('language.title')}>
      {LOCALES.map((l) => (
        <li key={l}>
          <button
            type="button"
            className="choice"
            lang={LOCALE_TAGS[l]}
            aria-pressed={l === current}
            onClick={() => {
              void changeLocale(l).then(onDone);
            }}
          >
            {LOCALE_NAMES[l]}
            {l === current && (
              <span className="choice__mark">
                <IconCheck />
              </span>
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Selector siempre visible (S10). El nombre de cada idioma aparece en su propio idioma. */
export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { t } = useTranslation();
  const current = useLocale();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="chip"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={`${t('language.title')}: ${LOCALE_NAMES[current]}`}
      >
        <IconGlobe size={20} />
        {!compact && <span lang={LOCALE_TAGS[current]}>{LOCALE_NAMES[current]}</span>}
      </button>
      {open && (
        <Sheet title={t('language.title')} onClose={() => setOpen(false)}>
          <LanguageList onDone={() => setOpen(false)} />
        </Sheet>
      )}
    </>
  );
}
