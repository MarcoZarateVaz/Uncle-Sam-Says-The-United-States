import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { lessonById, questionById } from '../../content/index.ts';
import { summarize } from '../../services/lessonSession.ts';
import { loc, useLocale } from '../../app/data.ts';
import { Eagle } from '../../components/Eagle.tsx';
import { RewardsPanel } from '../rewards/RewardsPanel.tsx';

/** Resultados de la lección (S21). Los premios se leen del ledger, nunca se recalculan aquí. */
export function ResultsScreen() {
  const { attemptId = '' } = useParams();
  const { t, i18n } = useTranslation();
  const locale = useLocale();
  const navigate = useNavigate();
  const summary = useLiveQuery(() => summarize(attemptId), [attemptId]);
  if (summary === undefined) return <p className="main muted">{t('app.loading')}</p>;
  if (summary === null) {
    return (
      <main id="main" className="main">
        <p>{t('errors.notFound')}</p>
      </main>
    );
  }
  const lesson = lessonById.get(summary.lessonId)?.lesson;
  const pct = new Intl.NumberFormat(i18n.language, { style: 'percent', maximumFractionDigits: 0 }).format(
    summary.accuracy,
  );
  const minutes = Math.floor(summary.durationMs / 60000);
  const seconds = Math.round((summary.durationMs % 60000) / 1000);
  const message =
    summary.accuracy === 1 && summary.evaluable > 0
      ? t('results.perfect')
      : summary.accuracy >= 0.8
        ? t('results.good')
        : t('results.keepGoing');
  return (
    <main id="main" className="main stack results">
      <div className="center">
        <Eagle
          size={112}
          emotion={
            summary.accuracy === 1 && summary.evaluable > 0
              ? 'celebrating'
              : summary.accuracy >= 0.8
                ? 'proud'
                : 'motivating'
          }
          enter="pop"
        />
      </div>
      <h1 className="center">{t('results.title')}</h1>
      {lesson && <p className="center muted">{loc(lesson.title, locale)}</p>}
      <p className="center speech">{message}</p>
      <dl className="stat-grid">
        <div className="stat">
          <dt>{t('results.accuracy')}</dt>
          <dd className="stat__value">{pct}</dd>
        </div>
        <div className="stat">
          <dt>{t('results.correct')}</dt>
          <dd className="stat__value">
            {summary.correct}/{summary.evaluable}
          </dd>
        </div>
        <div className="stat">
          <dt>{t('results.errors')}</dt>
          <dd className="stat__value">{summary.errors}</dd>
        </div>
        <div className="stat">
          <dt>{t('results.time')}</dt>
          <dd className="stat__value">
            {minutes}:{String(seconds).padStart(2, '0')}
          </dd>
        </div>
      </dl>
      {summary.notCounted > 0 && <p className="note">{t('results.notCounted', { count: summary.notCounted })}</p>}
      {summary.reviewQuestionIds.length > 0 && (
        <section className="card stack" aria-labelledby="to-review">
          <h2 id="to-review">{t('results.toReview')}</h2>
          <ul className="list">
            {summary.reviewQuestionIds.map((id) => (
              <li key={id} lang="en">
                {questionById.get(id)?.text}
              </li>
            ))}
          </ul>
        </section>
      )}
      <RewardsPanel attemptId={attemptId} />
      <button
        type="button"
        className="btn btn--primary btn--block"
        onClick={() => navigate('/learn', { replace: true })}
      >
        {t('results.next')}
      </button>
      <Link to="/report" className="btn btn--ghost btn--block" data-testid="results-report">
        {t('screens.report')}
      </Link>
    </main>
  );
}
