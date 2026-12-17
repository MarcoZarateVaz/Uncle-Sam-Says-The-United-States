import { NavLink, Outlet, Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { lazy, Suspense, useEffect, type ComponentType } from 'react';
import {
  IconCoin,
  IconCrown,
  IconFlame,
  IconLearn,
  IconMissions,
  IconPractice,
  IconProfile,
  IconStore,
} from './Icons.tsx';
import { LanguageSwitcher } from './LanguageSwitcher.tsx';
import { Eagle } from './Eagle.tsx';
import { StatusBanners } from './Notices.tsx';
import { useProfile, useStreak, useStudyDayCount, useWallet } from '../app/data.ts';
import { MyAvatar } from './Avatar.tsx';

const ReminderBanner = lazy(() =>
  import('../features/notifications/ReminderBanner.tsx').then((m) => ({ default: m.ReminderBanner })),
);

const ShakeWatcher = lazy(() =>
  import('../features/reports/ShakeWatcher.tsx').then((m) => ({ default: m.ShakeWatcher })),
);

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

function WalletChips() {
  const { t } = useTranslation();
  const wallet = useWallet();
  const level = wallet?.level.level ?? 1;
  const coins = wallet?.coins ?? 0;
  return (
    <>
      <Link to="/level-up" className="chip" aria-label={t('gam.levelChip', { level })}>
        <IconCrown size={20} />
        <span aria-hidden="true">{level}</span>
      </Link>
      <Link to="/store" className="chip" aria-label={t('gam.coinsChip', { count: coins })}>
        <IconCoin size={20} />
        <span aria-hidden="true">{coins}</span>
      </Link>
    </>
  );
}

/** Estructura común (DESIGN_SYSTEM § 4): barra superior y navegación inferior en móvil; tres columnas desde 1024 px. */
/** Al abrir la app o volver a ella (p. ej. tras medianoche) se aplican protectores pendientes (S31, V04). */
function useReconcileOnOpen() {
  useEffect(() => {
    const run = () => {
      if (document.visibilityState === 'visible') {
        void import('../services/gamification.ts').then((m) => m.reconcile()).catch(() => undefined);
      }
    };
    run();
    document.addEventListener('visibilitychange', run);
    return () => document.removeEventListener('visibilitychange', run);
  }, []);
}

export function AppShell() {
  const { t } = useTranslation();
  const profile = useProfile();
  const days = useStudyDayCount();
  useReconcileOnOpen();
  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        {t('app.skip')}
      </a>
      <header className="topbar">
        <LanguageSwitcher compact />
        <span className="topbar__spacer" />
        <StreakChip />
        <WalletChips />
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
          <Suspense fallback={null}>
            <ReminderBanner />
            <ShakeWatcher />
          </Suspense>
          <Suspense fallback={<p className="muted">{t('app.loading')}</p>}>
            <Outlet />
          </Suspense>
        </div>
      </main>
      <aside className="aside" aria-label={t('profile.title')}>
        <div className="row">
          <LanguageSwitcher />
          <StreakChip />
          <WalletChips />
        </div>
        {profile && (
          <Link to="/profile" className="card row card-link">
            <MyAvatar size={48} />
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
