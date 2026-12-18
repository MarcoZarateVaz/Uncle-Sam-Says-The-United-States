import {
  Component,
  Fragment,
  lazy,
  Suspense,
  useEffect,
  useState,
  type ComponentType,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { AppShell } from '../components/AppShell.tsx';
import { PathScreen } from '../features/path/PathScreen.tsx';
import { REPORTS_ENDPOINT } from '../config/reports.ts';
import { ACCOUNTS_ENABLED } from '../config/account.ts';
import { ComingSoon } from '../features/coming/ComingSoon.tsx';

// Carga diferida por pantalla: el arranque solo trae la estructura y la ruta (PLAN § 5).
const named = <K extends string>(load: () => Promise<Record<K, ComponentType>>, name: K) =>
  lazy(() => Promise.all([load(), featureStrings()]).then(([m]) => ({ default: m[name] })));
const Onboarding = named(() => import('../features/onboarding/Onboarding.tsx'), 'Onboarding');
const SectionsScreen = named(() => import('../features/path/SectionsScreen.tsx'), 'SectionsScreen');
const LessonScreen = named(() => import('../features/lesson/LessonScreen.tsx'), 'LessonScreen');
const ResultsScreen = named(() => import('../features/results/ResultsScreen.tsx'), 'ResultsScreen');
const ProfileScreen = named(() => import('../features/profile/ProfileScreen.tsx'), 'ProfileScreen');
const MyStateScreen = named(() => import('../features/profile/MyStateScreen.tsx'), 'MyStateScreen');
const SettingsScreen = named(() => import('../features/profile/SettingsScreen.tsx'), 'SettingsScreen');
const DataScreen = named(() => import('../features/profile/SettingsScreen.tsx'), 'DataScreen');
const AccountScreen = named(() => import('../features/account/AccountScreen.tsx'), 'AccountScreen');
const SourcesScreen = named(() => import('../features/profile/InfoScreens.tsx'), 'SourcesScreen');
const InstallScreen = named(() => import('../features/profile/InfoScreens.tsx'), 'InstallScreen');
const rewards = () => import('../features/rewards/RewardScreens.tsx');
const CalendarScreen = named(rewards, 'CalendarScreen');
const MissionsScreen = named(rewards, 'MissionsScreen');
const MedalsScreen = named(rewards, 'MedalsScreen');
const ChestScreen = named(rewards, 'ChestScreen');
const LevelScreen = named(rewards, 'LevelScreen');
const practice = () => import('../features/practice/PracticeScreens.tsx');
const PracticeHub = named(practice, 'PracticeHub');
const RepeatScreen = named(practice, 'RepeatScreen');
const ReadAloudScreen = named(practice, 'ReadAloudScreen');
const ListeningScreen = named(practice, 'ListeningScreen');
const DictionaryScreen = named(practice, 'DictionaryScreen');
const VoiceSettingsScreen = named(practice, 'VoiceSettingsScreen');
const AudioSettingsScreen = named(practice, 'AudioSettingsScreen');
const MockExamScreen = named(practice, 'MockExamScreen');
const StoreScreen = named(() => import('../features/store/StoreScreen.tsx'), 'StoreScreen');
const InventoryScreen = named(() => import('../features/store/InventoryScreen.tsx'), 'InventoryScreen');
const AvatarScreen = named(() => import('../features/store/AvatarScreen.tsx'), 'AvatarScreen');
const StatsScreen = named(() => import('../features/adaptive/StatsScreen.tsx'), 'StatsScreen');
const ConversationScreen = named(() => import('../features/conversation/ConversationScreen.tsx'), 'ConversationScreen');
const InterviewScreen = named(() => import('../features/interview/InterviewScreen.tsx'), 'InterviewScreen');
const WritingPractice = named(() => import('../features/practice/WritingPractice.tsx'), 'WritingPractice');
const ModeRoute = named(() => import('../features/adaptive/QuestionPractice.tsx'), 'ModeRoute');
const reportsMod = () => import('../features/reports/ReportScreens.tsx');
const ReportScreen = named(reportsMod, 'ReportScreen');
const ExerciseReportScreen = named(reportsMod, 'ExerciseReportScreen');
const ReportsScreen = named(reportsMod, 'ReportsScreen');
const HelpScreen = named(reportsMod, 'HelpScreen');
const NotificationsScreen = named(
  () => import('../features/notifications/NotificationsScreen.tsx'),
  'NotificationsScreen',
);
const NotFound = named(() => import('../features/profile/InfoScreens.tsx'), 'NotFound');
import { COMING_SOON } from './routes.ts';
import { usePreferences, useProfile } from './data.ts';
import { applyLocale, currentLocale, featureStrings } from '../i18n/index.ts';
import { activateExamVersion, contentEpoch, examVersionForProfile } from '../content/index.ts';

/** Aplica tema, tamaño de texto y movimiento guardados (S44). */
function PreferencesApplier() {
  const prefs = usePreferences();
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.text = prefs?.textSize ?? 'normal';
    root.dataset.motion = prefs?.motion ?? 'system';
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    const apply = () => {
      const theme = prefs?.theme ?? 'system';
      root.dataset.theme = theme === 'system' ? (mq?.matches ? 'dark' : 'light') : theme;
    };
    apply();
    mq?.addEventListener?.('change', apply);
    return () => mq?.removeEventListener?.('change', apply);
  }, [prefs]);
  useEffect(() => {
    if (prefs?.locale && prefs.locale !== currentLocale()) void applyLocale(prefs.locale);
  }, [prefs?.locale]);
  return null;
}

/** Sin perfil completo, toda ruta lleva a la bienvenida (S08). */
function RequireProfile({ children }: { children: ReactNode }) {
  const profile = useProfile();
  const { t } = useTranslation();
  if (profile === undefined) return <p className="main muted">{t('app.loading')}</p>;
  if (!profile?.onboardingCompleted) return <Navigate to="/welcome" replace />;
  return children;
}

function Loading() {
  const { t } = useTranslation();
  return <p className="main muted">{t('app.loading')}</p>;
}

function ScrollToHash() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
    else {
      window.scrollTo(0, 0);
      document.querySelector('.scroller')?.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return null;
}

function ErrorView() {
  const { t } = useTranslation();
  return (
    <main id="main" className="main stack">
      <h1>{t('errors.title')}</h1>
      <p>{t('errors.body')}</p>
      <a className="btn btn--primary" href={import.meta.env.BASE_URL + 'learn'}>
        {t('coming.backToPath')}
      </a>
    </main>
  );
}

class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error('Error de interfaz', error, info.componentStack);
  }
  override render() {
    return this.state.failed ? <ErrorView /> : this.props.children;
  }
}

function ComingRoute({ title, feature, phase }: { title: string; feature: string; phase: number }) {
  const { t } = useTranslation();
  return <ComingSoon title={t(title)} feature={feature} phase={phase} />;
}

export function AppRoutes() {
  // Envío opcional de reportes: solo si el propietario configuró el receptor. Al abrir y al volver la conexión.
  useEffect(() => {
    if (!REPORTS_ENDPOINT) return;
    const run = () => void import('../services/reportSync.ts').then((m) => m.syncPending());
    run();
    window.addEventListener('online', run);
    return () => window.removeEventListener('online', run);
  }, []);
  // Cuenta opcional (F7): solo si hay claves y ya había sesión o se vuelve de Google / del enlace del correo.
  useEffect(() => {
    if (!ACCOUNTS_ENABLED) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    void import('../services/account.ts').then((m) => {
      if (cancelled || !m.shouldInitAccount()) return;
      stop = m.startAutoSync();
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);
  return (
    <Routes>
      <Route path="/welcome" element={<Onboarding />} />
      <Route
        path="/lesson/:lessonId"
        element={
          <RequireProfile>
            <LessonScreen />
          </RequireProfile>
        }
      />
      <Route
        path="/results/:attemptId"
        element={
          <RequireProfile>
            <ResultsScreen />
          </RequireProfile>
        }
      />
      <Route
        element={
          <RequireProfile>
            <AppShell />
          </RequireProfile>
        }
      >
        <Route path="/" element={<Navigate to="/learn" replace />} />
        <Route path="/learn" element={<PathScreen />} />
        <Route path="/sections" element={<SectionsScreen />} />
        <Route path="/profile" element={<ProfileScreen />} />
        <Route path="/my-state" element={<MyStateScreen />} />
        <Route path="/settings" element={<SettingsScreen />} />
        <Route path="/settings/accessibility" element={<SettingsScreen />} />
        <Route path="/settings/data" element={<DataScreen />} />
        <Route path="/settings/account" element={<AccountScreen />} />
        <Route path="/settings/voice" element={<VoiceSettingsScreen />} />
        <Route path="/settings/notifications" element={<NotificationsScreen />} />
        <Route path="/settings/audio" element={<AudioSettingsScreen />} />
        <Route path="/practice" element={<PracticeHub />} />
        <Route path="/practice/pronunciation" element={<RepeatScreen />} />
        <Route path="/practice/words" element={<ReadAloudScreen />} />
        <Route path="/practice/listening" element={<ListeningScreen />} />
        <Route path="/practice/dictionary" element={<DictionaryScreen />} />
        <Route path="/practice/mock" element={<MockExamScreen />} />
        <Route path="/interview" element={<InterviewScreen />} />
        <Route path="/practice/writing" element={<WritingPractice />} />
        <Route path="/practice/conversation" element={<ConversationScreen />} />
        <Route path="/practice/:mode" element={<ModeRoute />} />
        <Route path="/sources" element={<SourcesScreen />} />
        <Route path="/install" element={<InstallScreen />} />
        <Route path="/streak" element={<CalendarScreen />} />
        <Route path="/missions" element={<MissionsScreen />} />
        <Route path="/medals" element={<MedalsScreen />} />
        <Route path="/chest" element={<ChestScreen />} />
        <Route path="/level-up" element={<LevelScreen />} />
        <Route path="/stats" element={<StatsScreen />} />
        <Route path="/store" element={<StoreScreen />} />
        <Route path="/inventory" element={<InventoryScreen />} />
        <Route path="/avatar" element={<AvatarScreen />} />
        <Route path="/report" element={<ReportScreen />} />
        <Route path="/report/exercise" element={<ExerciseReportScreen />} />
        <Route path="/reports" element={<ReportsScreen />} />
        <Route path="/help" element={<HelpScreen />} />
        {COMING_SOON.map((c) => (
          <Route
            key={c.path}
            path={`/${c.path}`}
            element={<ComingRoute title={c.title} feature={c.feature} phase={c.phase} />}
          />
        ))}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

/**
 * Mantiene el contenido activo (banco oficial de la versión elegida, o DEMO) alineado con el perfil y repinta la app
 * cuando cambia. Si el banco no se puede cargar, lo dice: nunca rellena con el DEMO.
 */
function ContentGate({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const profile = useProfile();
  const want = profile === undefined ? undefined : profile ? (examVersionForProfile(profile)?.id ?? null) : null;
  const [epoch, setEpoch] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (want === undefined) return;
    let live = true;
    activateExamVersion(want)
      .then(() => live && (setFailed(false), setEpoch(contentEpoch)))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [want]);
  if (failed)
    return (
      <div className="main stack" role="alert">
        <p>{t('exam.loadFailed')}</p>
        <button type="button" className="btn" onClick={() => window.location.reload()}>
          {t('app.retry')}
        </button>
      </div>
    );
  if (epoch === null) return <Loading />;
  return <Fragment key={epoch}>{children}</Fragment>;
}

export function App() {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return (
    <ErrorBoundary>
      <PreferencesApplier />
      <BrowserRouter basename={base || '/'}>
        <ScrollToHash />
        <ContentGate>
          <Suspense fallback={<Loading />}>
            <AppRoutes />
          </Suspense>
        </ContentGate>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
