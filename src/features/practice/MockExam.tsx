import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { activeBank, examVersions, questions } from '../../content/index.ts';
import { evaluate } from '../../engines/assessment/evaluate.ts';
import type { EvaluationResult } from '../../engines/assessment/types.ts';
import { countsAsAcademicError, isPassing } from '../../engines/assessment/evaluate.ts';
import { mockLimits, mockProgress, pickMockQuestions } from '../../engines/exam/mock.ts';
import { createRandom } from '../../engines/random.ts';
import { useLocationProfile, useProfile } from '../../app/data.ts';
import { newId } from '../../services/clock.ts';
import { resolveQuestion } from '../../services/questions.ts';
import { noteAnswer, recordSimulation } from '../../services/adaptive.ts';

/**
 * Simulacro del examen de civismo con las reglas oficiales de la versión elegida (2008: 10 preguntas, 6 aciertos;
 * 2025: 20 preguntas, 12 aciertos; 65/20: 10 de las 20 marcadas, 6 aciertos). Es práctica: no cambia la nota
 * de las lecciones. Solo entran preguntas con respuesta verificada y calificable.
 */
export function MockExamScreen() {
  const { t } = useTranslation();
  const profile = useProfile();
  const location = useLocationProfile();
  const [study6520, setStudy6520] = useState(false);
  const [run, setRun] = useState<{ ids: string[]; seed: string } | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [draft, setDraft] = useState('');
  const [feedback, setFeedback] = useState<{ result: EvaluationResult; answer: string } | null>(null);

  const ctx = useMemo(() => ({ stateId: location?.stateId ?? null }), [location?.stateId]);
  const exam = examVersions.find((v) => v.id === activeBank?.examVersionId);
  const rules = exam?.rules;

  if (profile === undefined || location === undefined) return <p className="muted">{t('app.loading')}</p>;
  if (!activeBank || !exam || !rules) {
    return (
      <div className="stack">
        <h1>{t('screens.mock')}</h1>
        <p className="notice" role="note">
          {t('exam.needVersion')}
        </p>
        <Link className="btn btn--primary" to="/profile">
          {t('exam.needVersionAction')}
        </Link>
      </div>
    );
  }

  const limits = mockLimits(rules, study6520);
  // Entran las preguntas con respuesta verificada para hoy: fijas, de tu estado o de cargos con mandato vigente.
  const gradablePool = questions
    .filter((q) => !study6520 || q.study6520)
    .map((q) => resolveQuestion(q, ctx))
    .filter((r) => !r.missingProfileData && r.concepts.length > 0);
  const excluded = questions.filter(
    (q) => (!study6520 || q.study6520) && !gradablePool.some((r) => r.id === q.id),
  ).length;

  const progress = mockProgress(limits, results);
  const current = run && progress.status === 'running' ? run.ids[results.length] : null;
  const resolved = current ? gradablePool.find((r) => r.id === current) : null;

  const start = () => {
    const seed = newId();
    const ids = pickMockQuestions(gradablePool, limits, createRandom(seed)).map((r) => r.id);
    setRun({ ids, seed });
    setResults([]);
    setDraft('');
    setFeedback(null);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!resolved || feedback || !draft.trim()) return;
    const result = evaluate({
      policy: 'civics',
      answer: draft,
      concepts: resolved.concepts.map((c) => ({ id: c.id, answers: c.answers })),
      requiredCount: resolved.requiredCount,
      knownWrong: resolved.distractors,
    });
    setFeedback({ result, answer: draft });
    void noteAnswer({ questionId: resolved.id, kind: 'free_written', outcome: result.outcome });
  };

  const next = () => {
    if (!feedback) return;
    const o = feedback.result.outcome;
    // «No se pudo saber» no cuenta ni a favor ni en contra: se vuelve a preguntar lo mismo.
    const graded = isPassing(o) ? true : countsAsAcademicError(o) ? false : null;
    if (graded !== null) {
      const all = [...results, graded];
      setResults(all);
      // Al terminar queda constancia del simulacro oficial para el indicador de preparación (S28).
      const end = mockProgress(limits, all);
      if (end.status !== 'running' && exam) {
        void recordSimulation({
          versionId: exam.id,
          study6520,
          correct: end.correct,
          incorrect: end.incorrect,
          passed: end.status === 'passed',
          official: true,
        });
      }
    }
    setFeedback(null);
    setDraft('');
  };

  if (!run || (progress.status !== 'running' && !feedback)) {
    return (
      <div className="stack">
        <h1>{t('screens.mock')}</h1>
        <p>{t('mock.rules', { asked: limits.asked, pass: limits.passAt, name: exam.name })}</p>
        <label className="choice">
          <input
            type="checkbox"
            checked={study6520}
            onChange={(e) => setStudy6520(e.target.checked)}
            disabled={!!run && progress.status === 'running'}
          />
          <span>{t('mock.study6520', { asked: rules.asked6520, pass: rules.passAt6520 })}</span>
        </label>
        {excluded > 0 && <p className="note">{t('mock.excluded', { count: excluded })}</p>}
        <p className="note">{t('mock.noGrade')}</p>
        {run && progress.status !== 'running' && (
          <section className="card stack" aria-live="polite" role="status">
            <h2>{t(progress.status === 'passed' ? 'mock.passed' : 'mock.failed')}</h2>
            <p>{t('mock.score', { correct: progress.correct, incorrect: progress.incorrect })}</p>
          </section>
        )}
        <button
          type="button"
          className="btn btn--primary"
          onClick={start}
          disabled={gradablePool.length < limits.asked}
        >
          {t(run ? 'mock.again' : 'mock.start')}
        </button>
      </div>
    );
  }

  const shown = feedback ? run.ids[results.length] : current;
  const q = questions.find((x) => x.id === shown);
  const r = shown ? gradablePool.find((x) => x.id === shown) : null;
  const o = feedback?.result.outcome;
  const accepted = r
    ? r.concepts
        .slice(0, r.requiredCount)
        .map((c) => c.answers[0])
        .join(' / ')
    : '';
  return (
    <div className="stack">
      <h1>{t('screens.mock')}</h1>
      <p className="note" aria-live="polite">
        {t('mock.question', { n: results.length + 1, total: limits.asked })}
        {' · '}
        {t('mock.score', { correct: progress.correct, incorrect: progress.incorrect })}
      </p>
      <form className="card stack" onSubmit={submit}>
        <p lang="en">
          <strong>{q?.text}</strong>
        </p>
        {r && r.requiredCount > 1 && <p className="note">{t('mock.needMany', { count: r.requiredCount })}</p>}
        <label htmlFor="mock-answer">{t('mock.answer')}</label>
        <input
          id="mock-answer"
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
        <div className="card stack" role="status">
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
