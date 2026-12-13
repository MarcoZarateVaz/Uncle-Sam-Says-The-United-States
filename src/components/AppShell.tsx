import { NavLink, Outlet, Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Suspense, type ComponentType } from 'react';
import { IconFlame, IconLearn, IconMissions, IconPractice, IconProfile, IconStore } from './Icons.tsx';
import { LanguageSwitcher } from './LanguageSwitcher.tsx';
import { Eagle } from './Eagle.tsx';
import { StatusBanners } from './Notices.tsx';
import { useProfile, useStreak, useStudyDayCount } from '../app/data.ts';
import { Avatar } from './Avatar.tsx';

const NAV: { to: string; key: string; Icon: ComponentType<{ size?: number }> }[] = [
  { to: '/learn', key: 'nav.learn', Icon: IconLearn },
  { to: '/practice', key: 'nav.practice', Icon: IconPractice },
  { to: '/missions', key: 'nav.missions', Icon: IconMissions },
  { to: '/store', key: 'nav.store', Icon: IconStore },
  { to: '/profile', key: 'nav.profile', Icon: IconProfile },
];

function NavItems() {
  const { t } = useTranslation();
  return NAV.map(({ to, key, Icon }) => (
    <NavLink key={to} to={to} className="navlink">
      <span className="navlink__icon">
        <Icon />
      </span>
      <span>{t(key)}</span>
    </NavLink>
  ));
}

function StreakChip() {
  const { t } = useTranslation();
  const streak = useStreak();
  const count = streak?.current ?? 0;
  return (
    <Link
      to="/streak"
      className="chip"
      aria-label={t('nav.streakChip', { count })}
      data-active={streak?.studiedToday ? 'true' : 'false'}
    >
      <IconFlame size={20} />
      <span aria-hidden="true">{count}</span>
    </Link>
  );
}

/** Estructura común (DESIGN_SYSTEM § 4): barra superior y navegación inferior en móvil; tres columnas desde 1024 px. */
export function AppShell() {
  const { t } = useTranslation();
  const profile = useProfile();
  const days = useStudyDayCount();
  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        {t('app.skip')}
      </a>
      <header className="topbar">
        <LanguageSwitcher compact />
        <span className="topbar__spacer" />
        <StreakChip />
      </header>
      <nav className="sidenav" aria-label={t('nav.main')}>
        <Link to="/learn" className="brand">
          <Eagle size={40} />
          {t('app.name')}
        </Link>
        <NavItems />
      </nav>
      <main id="main" className="scroller" tabIndex={-1}>
        <div className="main">
          <StatusBanners />
          <Suspense fallback={<p className="muted">{t('app.loading')}</p>}>
            <Outlet />
          </Suspense>
        </div>
      </main>
      <aside className="aside" aria-label={t('profile.title')}>
        <div className="row">
          <LanguageSwitcher />
          <StreakChip />
        </div>
        {profile && (
          <Link to="/profile" className="card row card-link">
            <Avatar id={profile.avatarId} size={48} />
            <span className="stack stack--tight">
              <strong>{t('profile.goal', { count: profile.dailyGoalMinutes })}</strong>
              <span className="note">{t('profile.daysStudied', { count: days ?? 0 })}</span>
            </span>
          </Link>
        )}
        <p className="note">{t('app.independent')}</p>
      </aside>
      <nav className="bottomnav" aria-label={t('nav.main')}>
        <NavItems />
      </nav>
    </div>
  );
}
