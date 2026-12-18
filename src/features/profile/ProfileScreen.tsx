import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { examVersionForProfile } from '../../content/index.ts';
import { ExamVersionPicker } from '../../components/ExamVersionPicker.tsx';
import { ACCOUNTS_ENABLED } from '../../config/account.ts';
import { saveProfile } from '../../services/profile.ts';
import { useProfile, useProgress, useStudyDayCount } from '../../app/data.ts';
import { MyAvatar } from '../../components/Avatar.tsx';
import { IconChevron } from '../../components/Icons.tsx';

const LINKS = [
  { to: '/my-state', key: 'profile.myState' },
  { to: '/streak', key: 'profile.streak' },
  { to: '/medals', key: 'profile.medals' },
  { to: '/level-up', key: 'gam.level.title' },
  { to: '/chest', key: 'gam.chests.title' },
  { to: '/avatar', key: 'screens.avatar' },
  { to: '/inventory', key: 'profile.inventory' },
  { to: '/settings', key: 'profile.settings' },
  { to: '/settings/data', key: 'profile.data' },
  ...(ACCOUNTS_ENABLED ? [{ to: '/settings/account', key: 'account.title' }] : []),
  { to: '/sources', key: 'profile.sources' },
  { to: '/install', key: 'profile.install' },
];

export function ProfileScreen() {
  const { t } = useTranslation();
  const profile = useProfile();
  const days = useStudyDayCount() ?? 0;
  const progress = useProgress();
  const done = progress ? Object.values(progress).filter((p) => p.completedCount > 0).length : 0;
  if (!profile) return <p className="muted">{t('app.loading')}</p>;
  const exam = examVersionForProfile(profile);
  const byDate = profile.examChoice === 'date' && !!profile.examFiledDate && !!exam;
  return (
    <div className="stack">
      <div className="row">
        <MyAvatar size={72} />
        <h1>{t('profile.title')}</h1>
      </div>
      <dl className="stat-grid">
        <div className="stat">
          <dt>{t('profile.daysStudied', { count: days })}</dt>
          <dd className="stat__value">{days}</dd>
        </div>
        <div className="stat">
          <dt>{t('profile.lessonsDone', { count: done })}</dt>
          <dd className="stat__value">{done}</dd>
        </div>
      </dl>
      <p>{t('profile.goal', { count: profile.dailyGoalMinutes })}</p>
      <p>{exam ? t('profile.exam', { name: exam.name }) : t('profile.examUnknown')}</p>
      {byDate ? (
        <p className="note">{t('exam.byDate', { name: exam?.name })}</p>
      ) : (
        <ExamVersionPicker
          value={profile.examVersionId ?? null}
          onChange={(id) => void saveProfile({ examVersionId: id })}
        />
      )}
      <ul className="list">
        {LINKS.map((l) => (
          <li key={l.to}>
            <Link className="list-link" to={l.to}>
              {t(l.key)}
              <IconChevron size={20} />
            </Link>
          </li>
        ))}
      </ul>
      <p className="note">{t('app.independent')}</p>
    </div>
  );
}
