import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { course, government, examVersions } from '../../content/index.ts';
import { useInstall } from '../../app/pwa.ts';
import { useStreak } from '../../app/data.ts';
import { DemoNotice } from '../../components/Notices.tsx';
import { ComingSoon } from '../coming/ComingSoon.tsx';

export function SourcesScreen() {
  const { t } = useTranslation();
  return (
    <div className="stack">
      <h1>{t('settings.sourcesTitle')}</h1>
      <DemoNotice />
      <p>{t('settings.sourcesBody')}</p>
      <ul className="list">
        <li>{t('settings.contentVersion', { version: course.contentVersion })}</li>
        <li>{t('myState.lastCheck', { version: government.versionId })}</li>
        {examVersions.map((v) => (
          <li key={v.id}>
            {v.name} <span className="badge badge--demo">{v.validationStatus}</span>
          </li>
        ))}
      </ul>
      <p>
        <a
          href="https://www.uscis.gov/citizenship/find-study-materials-and-resources"
          target="_blank"
          rel="noopener noreferrer"
        >
          USCIS
        </a>
      </p>
      <p className="note">{t('app.independent')}</p>
    </div>
  );
}

export function InstallScreen() {
  const { t } = useTranslation();
  const { event, installed } = useInstall();
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  return (
    <div className="stack">
      <h1>{t('settings.installTitle')}</h1>
      <p>{t('settings.installBody')}</p>
      {installed ? (
        <p className="badge badge--ok">{t('settings.installed')}</p>
      ) : event ? (
        <button
          type="button"
          className="btn btn--primary btn--block"
          onClick={() => {
            void event.prompt();
          }}
        >
          {t('settings.installButton')}
        </button>
      ) : (
        <p className="card">{ios ? t('settings.installIos') : t('settings.installOther')}</p>
      )}
    </div>
  );
}

export function StreakScreen() {
  const { t } = useTranslation();
  const streak = useStreak();
  return (
    <ComingSoon title={t('profile.streak')} feature="streak" phase={2}>
      {streak && (
        <dl className="stat-grid">
          <div className="stat">
            <dt>{t('streak.current')}</dt>
            <dd className="stat__value">{streak.current}</dd>
          </div>
          <div className="stat">
            <dt>{t('streak.record')}</dt>
            <dd className="stat__value">{streak.record}</dd>
          </div>
        </dl>
      )}
    </ComingSoon>
  );
}

export function NotFound() {
  const { t } = useTranslation();
  return (
    <div className="stack">
      <h1>{t('errors.notFound')}</h1>
      <Link className="btn btn--primary" to="/learn">
        {t('coming.backToPath')}
      </Link>
    </div>
  );
}
