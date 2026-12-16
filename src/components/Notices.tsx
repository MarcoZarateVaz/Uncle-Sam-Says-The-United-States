import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { contentIsDemo } from '../content/index.ts';
import { usePwa } from '../app/pwa.ts';
import { IconInfo } from './Icons.tsx';

/** Aviso permanente mientras el contenido no esté verificado (CLAUDE.md: no inventar preguntas oficiales). */
export function DemoNotice() {
  const { t } = useTranslation();
  if (!contentIsDemo) return null;
  return (
    <p className="notice" role="note">
      <IconInfo size={20} />
      <span>
        {t('app.demoContent')} <Link to="/profile">{t('exam.needVersionAction')}</Link>
      </span>
    </p>
  );
}

export function StatusBanners() {
  const { t } = useTranslation();
  const { offline, updateReady, inLesson, apply } = usePwa();
  return (
    <div className="banners" aria-live="polite">
      {offline && <p className="notice notice--info">{t('app.offline')}</p>}
      {updateReady && (
        <div className="notice notice--info row">
          <span>{inLesson ? t('app.updateAfterLesson') : t('app.updateReady')}</span>
          {!inLesson && apply && (
            <button type="button" className="btn btn--ghost" onClick={() => void apply()}>
              {t('app.updateNow')}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
