import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { gamificationConfig as cfg, type ChestRarity } from '../../config/gamification.ts';
import { useChests, useMedals, useQuests, useStreakView, type QuestView } from '../../app/gamification.ts';
import { chestPreview } from '../../engines/gamification/chests.ts';
import { xpToNext } from '../../engines/gamification/levels.ts';
import { addDays, monthGrid, type DayState } from '../../engines/progress/streak.ts';
import { openChest, reconcile } from '../../services/gamification.ts';
import { cue } from '../../services/feedback.ts';
import { usePreferences, useWallet } from '../../app/data.ts';
import {
  IconBack,
  IconBook,
  IconCheck,
  IconChevron,
  IconChest,
  IconCrown,
  IconFlag,
  IconFlame,
  IconShield,
  IconStar,
} from '../../components/Icons.tsx';
import { Eagle } from '../../components/Eagle.tsx';
import { Sheet } from '../../components/Sheet.tsx';

const fmtDate = (lang: string, date: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(lang, { timeZone: 'UTC', ...opts }).format(new Date(`${date}T12:00:00Z`));

const capitalize = (s: string, lang: string) => s.charAt(0).toLocaleUpperCase(lang) + s.slice(1);

function useReconcile() {
  // Al abrir el calendario o las misiones se aplican protectores pendientes (V04).
  useEffect(() => {
    void reconcile().catch(() => undefined);
  }, []);
}

function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 100;
  return (
    <div
      className="progress"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
    >
      <div className="progress__bar" style={{ transform: `scaleX(${pct / 100})` }} />
    </div>
  );
}

/** Calendario de rachas (S31, DESIGN_SYSTEM §5.6). Abierto desde la barra superior y desde Perfil. */
export function CalendarScreen() {
  const { t, i18n } = useTranslation();
  useReconcile();
  const view = useStreakView();
  const [month, setMonth] = useState<string | null>(null);
  const current = month ?? view?.today.slice(0, 7) ?? null;
  const grid = useMemo(
    () => (view && current ? monthGrid(current, view.today, view.days, view.shielded) : []),
    [view, current],
  );
  if (!view || !current) return <p className="muted">{t('app.loading')}</p>;
  const shift = (delta: number) => {
    const [y, m] = current.split('-').map(Number) as [number, number];
    const d = new Date(Date.UTC(y, m - 1 + delta, 1));
    setMonth(d.toISOString().slice(0, 7));
  };
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    fmtDate(i18n.language, addDays('2026-11-30', i), { weekday: 'narrow' }),
  );
  const weekdaysLong = Array.from({ length: 7 }, (_, i) =>
    fmtDate(i18n.language, addDays('2026-11-30', i), { weekday: 'long' }),
  );
  const rows = Array.from({ length: grid.length / 7 }, (_, r) => grid.slice(r * 7, r * 7 + 7));
  const stateLabel = (s: DayState, studiedToday?: boolean) =>
    s === 'today'
      ? `${t('gam.cal.today')}, ${studiedToday ? t('gam.cal.studied') : t('gam.cal.pending')}`
      : t(`gam.cal.${s}`);
  return (
    <div className="stack">
      <h1>{t('profile.streak')}</h1>
      <dl className="stat-grid">
        <div className="stat">
          <dt>{t('streak.current')}</dt>
          <dd className="stat__value">{t('gam.days', { count: view.current })}</dd>
        </div>
        <div className="stat">
          <dt>{t('streak.record')}</dt>
          <dd className="stat__value">{t('gam.days', { count: view.record })}</dd>
        </div>
        <div className="stat">
          <dt>{t('gam.cal.protectors')}</dt>
          <dd className="stat__value" data-testid="protector-stock">
            {view.protectors}/{cfg.streak.maxProtectors}
          </dd>
        </div>
        <div className="stat">
          <dt>{t('gam.cal.nextMilestone')}</dt>
          <dd className="stat__value">
            {view.next ? t('gam.days', { count: view.next }) : t('gam.cal.allMilestones')}
          </dd>
        </div>
      </dl>
      <p className="speech">
        {view.studiedToday ? (view.goalDone ? t('gam.cal.goalDone') : t('gam.cal.studiedToday')) : t('gam.cal.suggest')}
      </p>
      {!view.studiedToday && (
        <Link className="btn btn--primary" to="/learn">
          {t('gam.cal.practice')}
        </Link>
      )}
      <section className="card stack" aria-labelledby="cal-month">
        <div className="row cal-head">
          <button type="button" className="icon-btn" onClick={() => shift(-1)} aria-label={t('gam.cal.prev')}>
            <IconBack size={20} />
          </button>
          <h2 id="cal-month" aria-live="polite">
            {capitalize(fmtDate(i18n.language, `${current}-01`, { month: 'long', year: 'numeric' }), i18n.language)}
          </h2>
          <button type="button" className="icon-btn" onClick={() => shift(1)} aria-label={t('gam.cal.next')}>
            <IconChevron size={20} />
          </button>
        </div>
        <table className="calendar" aria-labelledby="cal-month">
          <thead>
            <tr>
              {weekdays.map((w, i) => (
                <th key={i} scope="col" abbr={weekdaysLong[i]}>
                  {w}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                {row.map((d) => (
                  <td
                    key={d.date}
                    data-state={d.state}
                    data-in-month={d.inMonth}
                    data-date={d.date}
                    data-studied={d.studiedToday ? 'true' : undefined}
                  >
                    <span className="calendar__day" aria-hidden="true">
                      {Number(d.date.slice(8))}
                    </span>
                    <span className="calendar__mark" aria-hidden="true">
                      {d.state === 'studied' || d.studiedToday ? (
                        <IconCheck size={14} />
                      ) : d.state === 'protected' ? (
                        <IconShield size={14} />
                      ) : null}
                    </span>
                    <span className="visually-hidden">
                      {fmtDate(i18n.language, d.date, { day: 'numeric', month: 'long' })}:{' '}
                      {stateLabel(d.state, d.studiedToday)}
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <ul className="legend" aria-label={t('gam.cal.legend')}>
          {(['today', 'studied', 'protected', 'missed', 'future'] as const).map((s) => (
            <li key={s} data-state={s}>
              <span className="legend__swatch" aria-hidden="true">
                {s === 'studied' ? <IconCheck size={12} /> : s === 'protected' ? <IconShield size={12} /> : null}
              </span>
              {t(`gam.cal.${s}`)}
            </li>
          ))}
        </ul>
      </section>
      <p className="note">{t('gam.cal.protectorHelp')}</p>
      <p className="note">{t('gam.cal.rest')}</p>
    </div>
  );
}

function QuestCard({ q }: { q: QuestView }) {
  const { t, i18n } = useTranslation();
  return (
    <li className="card stack stack--tight quest" data-done={q.done}>
      <div className="row">
        <span className="quest__icon" aria-hidden="true">
          {q.done ? <IconCheck size={20} /> : <IconFlag size={20} />}
        </span>
        <strong>{t(`gam.quest.${q.def.id}`)}</strong>
      </div>
      <Meter value={q.value} max={q.def.target} label={t(`gam.quest.${q.def.id}`)} />
      <p className="note">
        {q.done ? t('gam.missions.done') : t('gam.progress', { value: q.value, target: q.def.target })}
      </p>
      <p className="note">
        {t(`gam.questCat.${q.def.category}`)}.{' '}
        {t('gam.missions.reward', { xp: q.def.reward.xp, coins: q.def.reward.coins })}{' '}
        {t('gam.missions.ends', {
          date: fmtDate(i18n.language, q.expiresOn, { weekday: 'long', day: 'numeric', month: 'short' }),
        })}
      </p>
    </li>
  );
}

/** Misiones diarias y semanales (S35). Se completan solas al estudiar; ninguna exige micrófono. */
export function MissionsScreen() {
  const { t } = useTranslation();
  useReconcile();
  const quests = useQuests();
  if (!quests) return <p className="muted">{t('app.loading')}</p>;
  return (
    <div className="stack">
      <h1>{t('nav.missions')}</h1>
      {(['daily', 'weekly'] as const).map((p) => (
        <section key={p} className="stack" aria-labelledby={`q-${p}`}>
          <h2 id={`q-${p}`}>{t(`gam.missions.${p}`)}</h2>
          <ul className="stack quest-list">
            {quests[p].map((q) => (
              <QuestCard key={q.def.id} q={q} />
            ))}
          </ul>
          <p className="note">{t(`gam.missions.allBonus_${p}`)}</p>
        </section>
      ))}
      <div className="row">
        <Link className="btn btn--ghost" to="/medals">
          {t('profile.medals')}
        </Link>
        <Link className="btn btn--ghost" to="/chest">
          {t('gam.chests.title')}
        </Link>
      </div>
    </div>
  );
}

const MEDAL_ICON = {
  book: IconBook,
  flame: IconFlame,
  star: IconStar,
  check: IconCheck,
  crown: IconCrown,
  flag: IconFlag,
};

/** Colección de medallas (S36): una sola fuente, abierta desde Misiones y Perfil (V05). */
export function MedalsScreen() {
  const { t, i18n } = useTranslation();
  const medals = useMedals();
  if (!medals) return <p className="muted">{t('app.loading')}</p>;
  const date = (ms: number) => new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium' }).format(ms);
  return (
    <div className="stack">
      <h1>{t('profile.medals')}</h1>
      <ul className="medal-grid">
        {medals.map((m) => {
          const Icon = MEDAL_ICON[m.def.icon];
          const tiers = m.def.tiers.length;
          const earned = m.earned.length;
          const state = earned === tiers ? 'earned' : earned > 0 || m.value > 0 ? 'progress' : 'pending';
          const next = m.def.tiers[earned];
          const shown = next ?? m.def.tiers[tiers - 1];
          if (!shown) return null;
          const last = m.earned.at(-1);
          return (
            <li
              key={m.def.id}
              className="card stack stack--tight medal"
              data-state={state}
              data-rarity={shown.rarity}
              data-testid={`medal-${m.def.id}`}
            >
              <span className="medal__icon" aria-hidden="true">
                <Icon size={28} />
              </span>
              <h2 className="medal__name">{t(`gam.medal.${m.def.id}`)}</h2>
              <p className="note">{t(`gam.medalDesc.${m.def.metric}`, { count: shown.target })}</p>
              <p className="note">
                {t(`gam.medals.${state}`)}. {t('gam.medals.tier', { n: earned, total: tiers })}
              </p>
              {next && (
                <Meter value={Math.min(m.value, next.target)} max={next.target} label={t(`gam.medal.${m.def.id}`)} />
              )}
              <p className="note">
                {t(`gam.medalCat.${m.def.category}`)}. {t(`gam.rarity.${shown.rarity}`)}.{' '}
                {t('gam.medals.reward', { coins: shown.coins })}
              </p>
              {last && <p className="note">{t('gam.medals.earnedOn', { date: date(last.earnedAt) })}</p>}
            </li>
          );
        })}
      </ul>
      <div className="row">
        <Link className="btn btn--ghost" to="/missions">
          {t('nav.missions')}
        </Link>
        <Link className="btn btn--ghost" to="/profile">
          {t('nav.profile')}
        </Link>
      </div>
    </div>
  );
}

/** Cofres (S34): ganados estudiando, contenido fijado al concederse, vista previa honesta y animación omitible. */
export function ChestScreen() {
  const { t, i18n } = useTranslation();
  const chests = useChests();
  const prefs = usePreferences();
  const [opened, setOpened] = useState<{ coins: number; protector: boolean; rarity: ChestRarity } | null>(null);
  const [animating, setAnimating] = useState(false);
  if (!chests) return <p className="muted">{t('app.loading')}</p>;
  const pct = (n: number) => new Intl.NumberFormat(i18n.language, { style: 'percent' }).format(n);
  const open = async (id: string, rarity: ChestRarity) => {
    const contents = await openChest(id);
    if (!contents) return;
    cue('reward', prefs);
    setAnimating(prefs?.motion !== 'reduced');
    setOpened({ ...contents, rarity });
  };
  return (
    <div className="stack">
      <h1>{t('gam.chests.title')}</h1>
      <p className="note">{t('gam.chests.notGambling')}</p>
      {chests.length === 0 && <p className="empty">{t('gam.chests.none')}</p>}
      <ul className="stack">
        {chests.map((c) => {
          const p = chestPreview(c.rarity, cfg);
          return (
            <li key={c.id} className="card row chest" data-rarity={c.rarity}>
              <span className="chest__icon" aria-hidden="true">
                <IconChest size={32} />
              </span>
              <span className="stack stack--tight chest__text">
                <strong>{t(`gam.chests.kind.${c.rarity}`)}</strong>
                <span className="note">{t(`gam.reason.${c.reason}`)}</span>
                <span className="note">
                  {t('gam.chests.preview', { min: p.minCoins, max: p.maxCoins })}
                  {p.protectorChance > 0 && ` ${t('gam.chests.previewProtector', { pct: pct(p.protectorChance) })}`}
                </span>
              </span>
              {c.openedAt === null ? (
                <button type="button" className="btn btn--primary" onClick={() => void open(c.id, c.rarity)}>
                  {t('gam.chests.open')}
                </button>
              ) : (
                <span className="badge">{t('gam.chests.opened')}</span>
              )}
            </li>
          );
        })}
      </ul>
      {opened && (
        <Sheet title={t(`gam.chests.kind.${opened.rarity}`)} onClose={() => setOpened(null)}>
          <div className="stack center">
            <Eagle size={64} emotion={animating ? 'surprised' : 'celebrating'} enter="pop" />
            <span className="chest-open" data-animating={animating} data-rarity={opened.rarity} aria-hidden="true">
              <IconChest size={72} />
            </span>
            {animating && (
              <button type="button" className="btn btn--ghost" onClick={() => setAnimating(false)}>
                {t('gam.chests.skip')}
              </button>
            )}
            <p className="speech" role="status">
              {t('gam.chests.result', { count: opened.coins })}
              {opened.protector && ` ${t('gam.chests.resultProtector')}`}
            </p>
            <button type="button" className="btn btn--primary btn--block" onClick={() => setOpened(null)}>
              {t('app.continue')}
            </button>
          </div>
        </Sheet>
      )}
    </div>
  );
}

/** Nivel y rango (S30). El nivel nunca bloquea contenido académico. */
export function LevelScreen() {
  const { t } = useTranslation();
  const wallet = useWallet();
  if (!wallet) return <p className="muted">{t('app.loading')}</p>;
  const { level } = wallet;
  const upcoming = Array.from({ length: 3 }, (_, i) => level.level + 1 + i).filter((l) => l <= cfg.levels.max);
  return (
    <div className="stack">
      <h1>{t('gam.level.title')}</h1>
      <div className="card stack level-card">
        <p className="display">{t('gam.level.n', { level: level.level })}</p>
        <p className="speech">{t(`gam.rank.${level.rank}`)}</p>
        {!level.isMax ? (
          <>
            <Meter value={level.xpIntoLevel} max={level.xpForNext} label={t('gam.level.progress')} />
            <p className="note">
              {t('gam.level.toNext', { xp: level.xpForNext - level.xpIntoLevel, level: level.level + 1 })}
            </p>
          </>
        ) : (
          <p className="note">{t('gam.level.max')}</p>
        )}
      </div>
      <dl className="stat-grid">
        <div className="stat">
          <dt>{t('gam.level.totalXp')}</dt>
          <dd className="stat__value">{level.totalXp}</dd>
        </div>
        <div className="stat">
          <dt>{t('gam.coinsName')}</dt>
          <dd className="stat__value">{wallet.coins}</dd>
        </div>
      </dl>
      {upcoming.length > 0 && (
        <section className="stack" aria-labelledby="next-rewards">
          <h2 id="next-rewards">{t('gam.level.next')}</h2>
          <ul className="list">
            {upcoming.map((l) => (
              <li key={l}>
                {t('gam.level.reward', { level: l, coins: cfg.coins.levelUp, xp: xpToNext(l - 1, cfg.levels) })}
                {l % 5 === 0 && ` ${t('gam.level.rewardChest')}`}
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="note">{t('gam.level.neverBlocks')}</p>
      <p className="note">{t('gam.provisional')}</p>
    </div>
  );
}
