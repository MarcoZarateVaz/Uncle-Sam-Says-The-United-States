import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { lessonById, questionById } from '../../content/index.ts';
import type { LessonAttempt } from '../../database/db.ts';
import type { EvaluationResult } from '../../engines/assessment/types.ts';
import type { ExerciseInstance } from '../../engines/learning/exercises.ts';
import { completeLesson, currentExercise, startOrResume, submitAnswer } from '../../services/lessonSession.ts';
import { resolveById, type ProfileContext } from '../../services/questions.ts';
import { newId } from '../../services/clock.ts';
import { cue } from '../../services/feedback.ts';
import { countsAsAcademicError } from '../../engines/assessment/evaluate.ts';
import { db, LOCAL_PROFILE_ID } from '../../database/db.ts';
import { loc, useLocale, usePreferences } from '../../app/data.ts';
import { usePwa } from '../../app/pwa.ts';
import { IconClose } from '../../components/Icons.tsx';
import { Sheet } from '../../components/Sheet.tsx';
import { Eagle } from '../../components/Eagle.tsx';
import { draftToAnswer, ExerciseView, type Draft } from './Exercises.tsx';

/** La respuesta evaluada y el intento siguiente; el ejercicio en pantalla no cambia hasta pulsar Continuar. */
type Feedback = {
  result: EvaluationResult;
  requeued: boolean;
  advanced: boolean;
  finished: boolean;
  next: LessonAttempt;
};

function validAnswer(ex: ExerciseInstance, ctx: ProfileContext): string {
  switch (ex.kind) {
    case 'multiple_choice':
    case 'fill_blank':
      return ex.options.find((o) => o.conceptId)?.text ?? '';
    case 'multi_select':
      return ex.options
        .filter((o) => o.conceptId)
        .slice(0, ex.requiredCount)
        .map((o) => o.text)
        .join(', ');
    case 'word_order':
      return ex.target;
    case 'true_false':
      return ex.isTrue ? ex.proposed : (resolveById(ex.questionId, ctx).concepts[0]?.answers[0] ?? '');
    case 'written_answer':
      return resolveById(ex.questionId, ctx)
        .concepts.slice(0, ex.requiredCount)
        .map((c) => c.answers[0])
        .join(', ');
    case 'profile_needed':
      return '';
  }
}

const GOOD = new Set(['correct']);
const UNSURE = new Set(['ambiguous', 'not_evaluable', 'technical_error']);

/** Lección (S19, S49): un ejercicio a la vez, retroalimentación inmediata, salida segura y reanudación. */
export function LessonScreen() {
  const { lessonId = '' } = useParams();
  const { t } = useTranslation();
  const locale = useLocale();
  const navigate = useNavigate();
  const prefs = usePreferences();
  const [attempt, setAttempt] = useState<LessonAttempt | null>(null);
  const [resumed, setResumed] = useState(false);
  const [ctx, setCtx] = useState<ProfileContext>({ stateId: null });
  const [draft, setDraft] = useState<Draft>({});
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [showTr, setShowTr] = useState<boolean | null>(null);
  const nonce = useRef(newId());
  const headingRef = useRef<HTMLHeadingElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const flat = lessonById.get(lessonId);

  useEffect(() => {
    usePwa.getState().setInLesson(true);
    return () => usePwa.getState().setInLesson(false);
  }, []);

  useEffect(() => {
    if (!flat) return;
    let alive = true;
    void (async () => {
      try {
        const loc = await db.locationProfiles.get(LOCAL_PROFILE_ID);
        const c = { stateId: loc?.stateId ?? null };
        const r = await startOrResume(lessonId, c);
        if (!alive) return;
        setCtx(c);
        setAttempt(r.attempt);
        setResumed(r.resumed);
      } catch {
        if (alive) setError(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, [lessonId, flat]);

  const cur = attempt ? currentExercise(attempt) : null;
  useEffect(() => {
    headingRef.current?.focus();
  }, [cur?.exercise.id, cur?.retry]);
  useEffect(() => {
    if (feedback) feedbackRef.current?.focus();
  }, [feedback]);

  if (!flat) {
    return (
      <main id="main" className="main">
        <p>{t('errors.notFound')}</p>
      </main>
    );
  }
  if (error) {
    return (
      <main id="main" className="main stack">
        <h1>{t('errors.title')}</h1>
        <p>{t('errors.body')}</p>
        <button type="button" className="btn btn--primary" onClick={() => navigate('/learn')}>
          {t('coming.backToPath')}
        </button>
      </main>
    );
  }
  if (!attempt) return <p className="main muted">{t('app.loading')}</p>;

  const finish = async () => {
    setBusy(true);
    try {
      const summary = await completeLesson(attempt.id);
      setResumed(false);
      navigate(`/results/${summary.attemptId}`, { replace: true });
    } catch {
      setError(true);
    }
  };

  if (!cur) {
    // Todos los ejercicios respondidos pero sin cerrar (p. ej. la app se cerró justo antes).
    return (
      <main id="main" className="main stack center">
        <Eagle size={96} />
        <button type="button" className="btn btn--primary btn--block" onClick={() => void finish()} disabled={busy}>
          {t('lesson.next')}
        </button>
      </main>
    );
  }

  const ex = cur.exercise;
  const question = questionById.get(ex.questionId);
  const translation = locale !== 'en' && question ? question.translations[locale].text : null;
  const trVisible = showTr ?? prefs?.showTranslations ?? true;
  const answer = draftToAnswer(ex, draft);
  const progress = attempt.queue.length ? attempt.position / attempt.queue.length : 0;

  const check = async (forced?: 'skip') => {
    const a = forced ? ({ kind: 'skip' } as const) : answer;
    if (!a || busy) return;
    setBusy(true);
    try {
      const out = await submitAnswer(attempt.id, ex.id, a, `${attempt.id}:${attempt.position}:${nonce.current}`, ctx);
      if (out.result.outcome === 'correct') cue('correct', prefs);
      else if (countsAsAcademicError(out.result.outcome)) cue('incorrect', prefs);
      setFeedback({
        result: out.result,
        requeued: out.requeued,
        advanced: out.advanced,
        finished: out.finished,
        next: out.attempt,
      });
    } catch {
      setFeedback({
        result: { outcome: 'technical_error', matchedConceptIds: [] },
        requeued: false,
        advanced: false,
        finished: false,
        next: attempt,
      });
    } finally {
      setBusy(false);
    }
  };

  const proceed = async () => {
    const fb = feedback;
    nonce.current = newId();
    if (fb?.finished) return finish();
    if (fb) setAttempt(fb.next);
    setFeedback(null);
    setDraft({});
    setShowTr(null);
  };

  const outcome = feedback?.result.outcome;
  const tone = !outcome ? '' : GOOD.has(outcome) ? 'ok' : UNSURE.has(outcome) ? 'unsure' : 'bad';
  const instruction =
    ex.kind === 'written_answer' && ex.requiredCount > 1
      ? t('lesson.instructions.written_answer_many', { count: ex.requiredCount })
      : ex.kind === 'multi_select'
        ? t('lesson.instructions.multi_select', { count: ex.requiredCount })
        : t(`lesson.instructions.${ex.kind}`);

  return (
    <div className="lesson">
      <div className="lesson__top">
        <button type="button" className="icon-btn" onClick={() => setConfirmExit(true)} aria-label={t('lesson.exit')}>
          <IconClose />
        </button>
        <div
          className="progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={attempt.queue.length}
          aria-valuenow={attempt.position}
          aria-label={t('lesson.progress', {
            n: Math.min(attempt.position + 1, attempt.queue.length),
            total: attempt.queue.length,
          })}
        >
          <div className="progress__bar" style={{ transform: `scaleX(${progress})` }} />
        </div>
      </div>

      <main id="main" className="lesson__body stack">
        {resumed && attempt.position > 0 && <p className="notice notice--info">{t('lesson.resumed')}</p>}
        <p className="note">{cur.retry ? t('lesson.retryLater') : instruction}</p>
        {ex.kind === 'word_order' ? (
          <h1 ref={headingRef} tabIndex={-1} className="prompt">
            {translation && trVisible ? translation : instruction}
          </h1>
        ) : ex.kind === 'fill_blank' ? (
          <h1 ref={headingRef} tabIndex={-1} className="prompt" lang="en">
            {ex.before}{' '}
            <span className="blank">
              {draft.option ? ex.options.find((o) => o.id === draft.option)?.text : '_____'}
            </span>{' '}
            {ex.after}
          </h1>
        ) : (
          <h1 ref={headingRef} tabIndex={-1} className="prompt" lang="en">
            {ex.prompt}
          </h1>
        )}
        {translation && ex.kind !== 'word_order' && (
          <div className="stack stack--tight">
            <button
              type="button"
              className="btn btn--ghost btn--inline"
              aria-expanded={trVisible}
              onClick={() => setShowTr(!trVisible)}
            >
              {trVisible ? t('lesson.hideTranslation') : t('lesson.showTranslation')}
            </button>
            {trVisible && (
              <p className="translation">
                <span className="visually-hidden">{t('lesson.translationLabel')}: </span>
                {translation}
              </p>
            )}
          </div>
        )}

        {ex.kind === 'profile_needed' ? (
          <div className="card stack">
            <p>{t(`lesson.profileMissing.${ex.missing}`)}</p>
            <button type="button" className="btn" onClick={() => navigate('/my-state')}>
              {t('lesson.goToMyState')}
            </button>
          </div>
        ) : (
          <ExerciseView
            ex={ex}
            draft={draft}
            setDraft={setDraft}
            locked={!!feedback || busy}
            onSubmit={() => void check()}
          />
        )}
      </main>

      <div className={`lesson__foot${feedback ? ` feedback feedback--${tone}` : ''}`}>
        {feedback ? (
          <div ref={feedbackRef} tabIndex={-1} className="stack" role="status">
            <h2 className="feedback__title">{t(`lesson.outcomes.${feedback.result.outcome}`)}</h2>
            {(outcome === 'incorrect' || outcome === 'partial' || outcome === 'incomplete') && (
              <p className="feedback__text">
                {t('lesson.validAnswer')} <strong lang="en">{validAnswer(ex, ctx)}</strong>
              </p>
            )}
            {question && outcome !== 'ambiguous' && ex.kind !== 'profile_needed' && (
              <p className="feedback__text">
                <strong>{t('lesson.explanation')}:</strong> {loc(question.explanation.quick, locale)}
              </p>
            )}
            {feedback.requeued && <p className="feedback__text">{t('lesson.retryLater')}</p>}
            <button
              type="button"
              className={`btn btn--block ${tone === 'ok' ? 'btn--ok' : tone === 'bad' ? 'btn--bad' : 'btn--primary'}`}
              onClick={() => void proceed()}
              disabled={busy}
            >
              {t('lesson.next')}
            </button>
          </div>
        ) : ex.kind === 'profile_needed' ? (
          <button
            type="button"
            className="btn btn--primary btn--block"
            onClick={() => void check('skip')}
            disabled={busy}
          >
            {t('lesson.skip')}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn--primary btn--block"
            onClick={() => void check()}
            disabled={!answer || busy}
          >
            {t('lesson.check')}
          </button>
        )}
      </div>

      {confirmExit && (
        <Sheet title={t('lesson.exit')} onClose={() => setConfirmExit(false)}>
          <p>{t('lesson.exitConfirm')}</p>
          <button type="button" className="btn btn--bad btn--block" onClick={() => navigate('/learn')}>
            {t('lesson.exit')}
          </button>
          <button type="button" className="btn btn--block" onClick={() => setConfirmExit(false)}>
            {t('app.cancel')}
          </button>
        </Sheet>
      )}
    </div>
  );
}
