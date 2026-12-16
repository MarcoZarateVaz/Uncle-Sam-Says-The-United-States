import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { gamificationConfig as cfg } from '../../config/gamification.ts';
import { useAttemptRewards } from '../../app/gamification.ts';
import { usePreferences } from '../../app/data.ts';
import { levelFromXp } from '../../engines/gamification/levels.ts';
import { cue } from '../../services/feedback.ts';
import { Sheet } from '../../components/Sheet.tsx';
import { Eagle } from '../../components/Eagle.tsx';

/** Premios de la lección (S21, S29–S36): qué se ganó y por qué, leído del ledger. */
export function RewardsPanel({ attemptId }: { attemptId: string }) {
  const { t } = useTranslation();
  const r = useAttemptRewards(attemptId);
  const prefs = usePreferences();
  const [dismissed, setDismissed] = useState(false);
  const played = useRef(false);
  const before = r ? levelFromXp(r.xpBefore, cfg.levels) : null;
  const after = r ? levelFromXp(r.xpBefore + r.xp, cfg.levels) : null;
  const leveled = Boolean(before && after && after.level > before.level);
  useEffect(() => {
    if (!r || played.current || prefs === undefined) return;
    played.current = true;
    if (r.xp > 0 || r.coins > 0) cue(leveled ? 'levelUp' : 'reward', prefs);
  }, [r, prefs, leveled]);
  if (!r) return null;
  return (
    <section className="card stack rewards" aria-labelledby="rewards-h" data-testid="rewards">
      <h2 id="rewards-h">{t('gam.results.title')}</h2>
      {r.xp === 0 && <p className="note">{t('gam.results.noXp')}</p>}
      <ul className="list rewards__list">
        {r.reasons.map((x, i) => (
          <li key={i} data-kind={x.kind}>
            <strong>
              {x.kind === 'xp' ? t('gam.results.xp', { count: x.amount }) : t('gam.results.coins', { count: x.amount })}
            </strong>{' '}
            {t(`gam.reason.${x.reason}`)}
          </li>
        ))}
        {r.quests.map((q) => (
          <li key={q}>{t('gam.results.questDone', { name: t(`gam.quest.${q}`) })}</li>
        ))}
        {r.medals.map((m) => (
          <li key={m.id}>
            <Link to="/medals">{t('gam.results.medal', { name: t(`gam.medal.${m.achievementId}`) })}</Link>
          </li>
        ))}
        {r.protectors > 0 && <li>{t('gam.results.protector')}</li>}
        {r.chests.map((c) => (
          <li key={c.id}>
            <Link to="/chest">{t('gam.results.chest', { kind: t(`gam.chests.kind.${c.rarity}`) })}</Link>
          </li>
        ))}
      </ul>
      {r.quests.length > 0 && (
        <Link className="btn btn--ghost" to="/missions">
          {t('nav.missions')}
        </Link>
      )}
      {leveled && after && !dismissed && (
        <Sheet title={t('gam.level.up')} onClose={() => setDismissed(true)}>
          <div className="stack center level-up" data-testid="level-up">
            <Eagle size={96} emotion="celebrating" enter="pop" />
            <p className="display">{t('gam.level.n', { level: after.level })}</p>
            <p className="speech">{t(`gam.rank.${after.rank}`)}</p>
            <p className="note">
              {t('gam.level.upBody', { coins: cfg.coins.levelUp * (after.level - (before?.level ?? after.level)) })}
            </p>
            <button type="button" className="btn btn--primary btn--block" onClick={() => setDismissed(true)}>
              {t('app.continue')}
            </button>
          </div>
        </Sheet>
      )}
    </section>
  );
}
