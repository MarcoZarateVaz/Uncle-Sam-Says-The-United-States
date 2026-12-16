import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useAdaptive, useLocationProfile } from '../../app/data.ts';
import { questionById } from '../../content/index.ts';
import { evaluate, countsAsAcademicError, isPassing } from '../../engines/assessment/evaluate.ts';
import type { EvaluationResult } from '../../engines/assessment/types.ts';
import { Eagle } from '../../components/Eagle.tsx';
import { newId } from '../../services/clock.ts';
import { gradableRefs, noteAnswer, selectForPractice, type PracticeMode } from '../../services/adaptive.ts';
import { resolveQuestion } from '../../services/questions.ts';

const SESSION_SIZE = 10;

/**
 * Práctica fuera de la lección (S25, S27, S41): repaso de lo estudiado que toca hoy, errores a reforzar o una
 * pregunta elegida. Respuesta escrita; nunca penaliza (sin vidas ni XP) y un error técnico no cuenta.
 */
export function QuestionPractice({ mode }: { mode: PracticeMode | 'single' }) {
  const { t } = useTranslation();
  const location = useLocationProfile();
  const stateId = location === undefined ? undefined : (location?.stateId ?? null);
  const snap = useAdaptive(stateId);
  const [run, setRun] = useState<{ ids: string[] } | null>(null);
  const [pos, setPos] = useState(0);
  const [stats, setStats] = useState({ ok: 0, miss: 0 });
  const [draft, setDraft] = useState('');
  const [feedback, setFeedback] = useState<EvaluationResult | null>(null);
  const [chosen, setChosen] = useState('');
  const ctx = useMemo(() => ({ stateId: stateId ?? null }), [stateId]);
  const pool = useMemo(() => (stateId === undefined ? [] : gradableRefs(ctx)), [stateId, ctx]);
  if (!snap) return <p className="muted">{t('app.loading')}</p>;

  const title = t(`practiceMode.${mode}.title`);
  const start = (ids: string[]) => {
    setRun({ ids });
    setPos(0);
    setStats({ ok: 0, miss: 0 });
    setDraft('');
    setFeedback(null);
  };
  const begin = () => {
    if (mode === 'single') return chosen && start([chosen]);
    const picked = selectForPractice(mode, pool, snap, { count: SESSION_SIZE, seed: newId() });
    if (picked.length) start(picked.map((q) => q.id));
  };

  const available =
    mode === 'review'
      ? new Set([...snap.queues.due, ...snap.queues.maintenance, ...snap.queues.upcoming]).size
      : mode === 'errors'
        ? snap.queues.errors.length
        : pool.length;

  const finished = run !== null && pos >= run.ids.length;
  const currentId = run && !finished ? run.ids[pos] : undefined;
  const q = currentId ? questionById.get(currentId) : undefined;
  const resolved = currentId && q ? resolveQuestion(q, ctx) : null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!resolved || feedback || !draft.trim()) return;
    const result = evaluate({
      policy: 'civics',
      answer: draft,
      concepts: resolved.concepts.map((c) => ({ id: c.id, answers: c.answers })),
      requiredCount: resolved.requiredCount,
      knownWrong: resolved.distractors,
    });
    setFeedback(result);
    await noteAnswer({ questionId: resolved.id, kind: 'free_written', outcome: result.outcome });
  };
  const next = () => {
    if (!feedback) return;
    const o = feedback.outcome;
    if (isPassing(o)) setStats((s) => ({ ...s, ok: s.ok + 1 }));
    else if (countsAsAcademicError(o)) setStats((s) => ({ ...s, miss: s.miss + 1 }));
    // Lo que no se pudo calificar no cuenta y la pregunta se vuelve a mostrar.
    if (isPassing(o) || countsAsAcademicError(o)) setPos(pos + 1);
    setFeedback(null);
    setDraft('');
  };

  if (!run || finished) {
    return (
      <div className="stack">
        <h1>{title}</h1>
        <p>{t(`practiceMode.${mode}.body`)}</p>
        {finished && (
          <section className="card stack center" role="status" data-testid="practice-done">
            <Eagle size={72} emotion={stats.miss === 0 ? 'proud' : 'motivating'} enter="pop" />
            <p className="speech">{t('practiceMode.done', { ok: stats.ok, miss: stats.miss })}</p>
            <p className="note">{t('practiceMode.noPenalty')}</p>
          </section>
        )}
        {mode === 'single' ? (
          <div className="stack">
            <label htmlFor="pick-q">{t('practiceMode.single.choose')}</label>
            <select id="pick-q" className="input" value={chosen} onChange={(e) => setChosen(e.target.value)}>
              <option value="">{t('practiceMode.single.placeholder')}</option>
              {pool.map((p) => (
                <option key={p.id} value={p.id}>
                  {questionById.get(p.id)?.text.slice(0, 80)}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <p className="note" data-testid="available">
            {available > 0 ? t('practiceMode.available', { count: available }) : t(`practiceMode.${mode}.empty`)}
          </p>
        )}
        <button
          type="button"
          className="btn btn--primary"
          onClick={begin}
          disabled={mode === 'single' ? !chosen : available === 0}
          data-testid="practice-start"
        >
          {t(finished ? 'practiceMode.again' : 'practiceMode.start')}
        </button>
        <Link className="btn btn--ghost" to="/practice">
          {t('practiceMode.back')}
        </Link>
      </div>
    );
  }

  const accepted = resolved
    ? resolved.concepts
        .slice(0, resolved.requiredCount)
        .map((c) => c.answers[0])
        .join(' / ')
    : '';
  const o = feedback?.outcome;
  return (
    <div className="stack">
      <h1>{title}</h1>
      <p className="note" aria-live="polite">
        {t('practiceMode.progress', { n: Math.min(pos + 1, run.ids.length), total: run.ids.length })}
      </p>
      <form className="card stack" onSubmit={(e) => void submit(e)}>
        <p lang="en">
          <strong>{q?.text}</strong>
        </p>
        {resolved && resolved.requiredCount > 1 && (
          <p className="note">{t('mock.needMany', { count: resolved.requiredCount })}</p>
        )}
        <label htmlFor="practice-answer">{t('mock.answer')}</label>
        <input
          id="practice-answer"
          className="input"
          lang="en"
          autoComplete="off"
          value={draft}
          disabled={!!feedback}
          onChange={(e) => setDraft(e.target.value)}
        />
        {!feedback && (
          <button type="submit" className="btn btn--primary" disabled={!draft.trim()}>
            {t('mock.submit')}
          </button>
        )}
      </form>
      {feedback && (
        <div className="card stack" role="status" data-testid="practice-feedback">
          <h2>{t(`lesson.outcomes.${o}`)}</h2>
          {o !== 'correct' && (
            <p>
              {t('mock.accepted')} <strong lang="en">{accepted}</strong>
            </p>
          )}
          <button type="button" className="btn btn--primary" onClick={next}>
            {t(o && (isPassing(o) || countsAsAcademicError(o)) ? 'mock.next' : 'mock.retry')}
          </button>
        </div>
      )}
    </div>
  );
}
