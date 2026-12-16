import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useAdaptive, useLocationProfile } from '../../app/data.ts';
import { Eagle } from '../../components/Eagle.tsx';
import { COMPONENTS, type ComponentScore } from '../../engines/adaptive/readiness.ts';

/**
 * Estadísticas y preparación (S28, S32): un desglose comprensible, «sin evidencia suficiente» cuando falta,
 * y nunca una probabilidad de aprobar.
 */
export function StatsScreen() {
  const { t } = useTranslation();
  const location = useLocationProfile();
  const snap = useAdaptive(location === undefined ? undefined : (location?.stateId ?? null));
  if (!snap) return <p className="muted">{t('app.loading')}</p>;
  const { readiness: r, queues } = snap;
  const order = COMPONENTS.map((c) => r.components.find((x) => x.component === c)).filter(
    (x): x is ComponentScore => !!x,
  );
  return (
    <div className="stack stats">
      <h1>{t('screens.stats')}</h1>
      <section className="card stack" aria-labelledby="ready-h" data-testid="readiness">
        <h2 id="ready-h">{t('stats.readiness')}</h2>
        {r.overall === null ? (
          <div className="stack center">
            <Eagle size={72} emotion="understanding" />
            <p className="speech" data-testid="insufficient">
              {t('stats.insufficient')}
            </p>
            <p className="note">{t('stats.insufficientHow')}</p>
          </div>
        ) : (
          <>
            <p className="display" data-testid="readiness-score">
              {r.overall}
              <span className="note"> / 100</span>
            </p>
            <p className="note">{t('stats.coverage', { pct: Math.round(r.covered * 100) })}</p>
          </>
        )}
        <p className="note">{t('stats.notProbability')}</p>
        <ul className="list" aria-label={t('stats.breakdown')}>
          {order.map((c) => (
            <li key={c.component} className="card stack stack--tight" data-component={c.component}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <strong>{t(`stats.component.${c.component}`)}</strong>
                <span data-testid={`score-${c.component}`}>
                  {c.score === null ? t('stats.noEvidence') : `${c.score}/100`}
                </span>
              </div>
              {c.score === null ? (
                <span className="note">{t('stats.needMore', { have: c.evidence, need: c.needed })}</span>
              ) : (
                <progress max={100} value={c.score} aria-label={t(`stats.component.${c.component}`)} />
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="card stack" aria-labelledby="today-h">
        <h2 id="today-h">{t('stats.today')}</h2>
        <p className="note">{t('stats.studied', { studied: snap.studied, total: snap.poolSize })}</p>
        <ul className="list">
          <li>
            <Link className="list-link" to="/practice/review">
              <span>{t('stats.queue.due')}</span>
              <strong data-testid="q-due">{queues.due.length + queues.maintenance.length}</strong>
            </Link>
          </li>
          <li>
            <Link className="list-link" to="/practice/errors">
              <span>{t('stats.queue.errors')}</span>
              <strong data-testid="q-errors">{queues.errors.length}</strong>
            </Link>
          </li>
          <li className="list-link" style={{ cursor: 'default' }}>
            <span>{t('stats.queue.new')}</span>
            <strong data-testid="q-new">{queues.new.length}</strong>
          </li>
          <li className="list-link" style={{ cursor: 'default' }}>
            <span>{t('stats.queue.upcoming')}</span>
            <strong>{queues.upcoming.length}</strong>
          </li>
        </ul>
      </section>

      <section className="stack" aria-labelledby="rec-h">
        <h2 id="rec-h">{t('stats.recommendations')}</h2>
        {snap.recommendations.length === 0 ? (
          <p className="muted">{t('stats.noRecommendations')}</p>
        ) : (
          <ul className="list">
            {snap.recommendations.map((rec) => (
              <li key={rec.rule + JSON.stringify(rec.params)} className="card" data-rule={rec.rule}>
                {t(`stats.rule.${rec.rule}`, rec.params)}
              </li>
            ))}
          </ul>
        )}
      </section>

      {snap.byCategory.length > 0 && (
        <section className="stack" aria-labelledby="cat-h">
          <h2 id="cat-h">{t('stats.byCategory')}</h2>
          <ul className="list">
            {snap.byCategory.map((c) => (
              <li key={c.category} className="card row" style={{ justifyContent: 'space-between' }}>
                <span>{c.category}</span>
                <span className="note">
                  {t('stats.studiedOf', { studied: c.studied, total: c.total })}
                  {c.accuracy !== null && ` · ${Math.round(c.accuracy * 100)}%`}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
