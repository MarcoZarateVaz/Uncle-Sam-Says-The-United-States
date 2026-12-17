import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { lessonById, questionById } from '../../content/index.ts';
import type { LessonAttempt } from '../../database/db.ts';
import type { EvaluationResult } from '../../engines/assessment/types.ts';
import type { ExerciseInstance } from '../../engines/learning/exercises.ts';
import { hintFor } from '../../engines/learning/hint.ts';
import { completeLesson, currentExercise, startOrResume, submitAnswer } from '../../services/lessonSession.ts';
import { resolveById, type ProfileContext } from '../../services/questions.ts';
import { newId } from '../../services/clock.ts';
import { cue } from '../../services/feedback.ts';
import { Eagle } from '../../components/Eagle.tsx';
import { useEmotion, useSpeechSync } from '../../app/character.ts';
import { answerEvent } from '../../engines/characters/emotions.ts';
import { countsAsAcademicError } from '../../engines/assessment/evaluate.ts';
import { db, LOCAL_PROFILE_ID } from '../../database/db.ts';
import { loc, useLocale, usePreferences } from '../../app/data.ts';
import { usePwa } from '../../app/pwa.ts';
import { IconClose } from '../../components/Icons.tsx';
import { Sheet } from '../../components/Sheet.tsx';
import { draftToAnswer, ExerciseView, type Draft } from './Exercises.tsx';
import { ListenButtons } from '../voice/VoiceControls.tsx';
import { lessonCapabilities, stopAllVoice } from '../../services/voice.ts';

/** La respuesta evaluada y el intento siguiente; el ejercicio en pantalla no cambia hasta pulsar Continuar. */
type Feedback = {
  result: EvaluationResult;
  requeued: boolean;
  advanced: boolean;
  finished: boolean;
  next: LessonAttempt;
};

const GRADED = new Set(['correct', 'partial', 'incorrect', 'incomplete']);

function validAnswer(ex: ExerciseInstance, ctx: ProfileContext): string {
  switch (ex.kind) {
    case 'multiple_choice':
    case 'fill_blank':
    case 'listen_select':
    case 'listen_missing':
    case 'pronunciation_pick':
    case 'translate':
    case 'audio_match':
      return ex.options.find((o) => o.conceptId)?.text ?? '';
    case 'listen_write':
    case 'listen_repeat':
    case 'read_aloud':
      return ex.target;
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
    case 'speak_answer':
      return resolveById(ex.questionId, ctx)
        .concepts.slice(0, ex.requiredCount)
        .map((c) => c.answers[0])
        .join(', ');
    case 'profile_needed':
      return '';
  }
}

/** Formatos que se califican contra las respuestas aceptadas de la pregunta (no contra una frase exacta). */
const QUESTION_KINDS = new Set<ExerciseInstance['kind']>([
  'multiple_choice',
  'fill_blank',
  'true_false',
  'multi_select',
  'written_answer',
  'speak_answer',
]);

/** Todas las respuestas aceptadas, una fila por idea; la primera forma es la oficial y las demás, variantes (S17). */
function acceptedAnswers(ex: ExerciseInstance, ctx: ProfileContext): string[][] {
  if (!QUESTION_KINDS.has(ex.kind)) return [];
  try {
    return resolveById(ex.questionId, ctx)
      .concepts.map((c) => [...new Set(c.answers)])
      .filter((a) => a.length > 0);
  } catch {
    return [];
  }
}

/** Formatos en los que una pista («2 · G_____») ayuda sin regalar la respuesta. */
const HINTABLE = new Set<ExerciseInstance['kind']>([
  'multiple_choice',
  'multi_select',
  'fill_blank',
  'written_answer',
  'speak_answer',
  'listen_select',
  'listen_write',
  'listen_missing',
]);

/** Formatos donde la traducción revelaría la respuesta o la sustituye. */
const HIDES_TRANSLATION = new Set<ExerciseInstance['kind']>([
  'word_order',
  'listen_select',
  'listen_write',
  'pronunciation_pick',
  'audio_match',
  'translate',
  'listen_repeat',
]);

function Prompt({
  ex,
  draft,
  headingRef,
  instruction,
  translation,
  trVisible,
  showText,
  setShowText,
}: {
  ex: ExerciseInstance;
  draft: Draft;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  instruction: string;
  translation: string | null;
  trVisible: boolean;
  showText: boolean;
  setShowText: (v: boolean) => void;
}) {
  const { t } = useTranslation();
  const locale = useLocale();
  const pickedText = 'options' in ex ? ex.options.find((o) => o.id === draft.option)?.text : undefined;
  const reveal = (text: string) => (
    <div className="stack stack--tight">
      <button
        type="button"
        className="btn btn--ghost btn--inline"
        aria-expanded={showText}
        onClick={() => setShowText(!showText)}
      >
        {showText ? t('voice.hideText') : t('voice.showText')}
      </button>
      {showText && (
        <p className="translation" lang="en">
          {text}
        </p>
      )}
    </div>
  );
  switch (ex.kind) {
    case 'word_order':
      return (
        <h1 ref={headingRef} tabIndex={-1} className="prompt">
          {translation && trVisible ? translation : instruction}
        </h1>
      );
    case 'fill_blank':
    case 'listen_missing':
      return (
        <>
          <h1 ref={headingRef} tabIndex={-1} className="prompt" lang="en">
            {ex.before} <span className="blank">{pickedText ?? '_____'}</span> {ex.after}
          </h1>
          {ex.kind === 'listen_missing' && <ListenButtons text={ex.audio} />}
        </>
      );
    case 'listen_select':
    case 'listen_write':
    case 'pronunciation_pick':
    case 'audio_match':
      return (
        <>
          <h1 ref={headingRef} tabIndex={-1} className="prompt">
            {instruction}
          </h1>
          <ListenButtons text={ex.audio} />
          {/* Alternativa accesible: el texto de lo que suena (S19, S44). */}
          {reveal(ex.audio)}
        </>
      );
    case 'translate':
      return (
        <h1 ref={headingRef} tabIndex={-1} className="prompt" lang={locale}>
          {ex.source}
        </h1>
      );
    case 'listen_repeat':
      return (
        <>
          <h1 ref={headingRef} tabIndex={-1} className="prompt">
            {instruction}
          </h1>
          <ListenButtons text={ex.target} />
        </>
      );
    case 'read_aloud':
      return (
        <h1 ref={headingRef} tabIndex={-1} className="prompt">
          {instruction}
        </h1>
      );
    case 'speak_answer':
      return (
        <>
          <h1 ref={headingRef} tabIndex={-1} className="prompt" lang="en">
            {ex.prompt}
          </h1>
          <ListenButtons text={ex.prompt} />
        </>
      );
    default:
      return (
        <h1 ref={headingRef} tabIndex={-1} className="prompt" lang="en">
          {ex.prompt}
        </h1>
      );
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
  const [hints, setHints] = useState(0);
  const nonce = useRef(newId());
  const eagle = useEmotion('lesson');
  const correctRun = useRef(0);
  useSpeechSync(eagle.emit);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const flat = lessonById.get(lessonId);

  useEffect(() => {
    usePwa.getState().setInLesson(true);
    return () => {
      usePwa.getState().setInLesson(false);
      stopAllVoice();
    };
  }, []);

  useEffect(() => {
    if (!flat) return;
    let alive = true;
    void (async () => {
      try {
        const loc = await db.locationProfiles.get(LOCAL_PROFILE_ID);
        const p = await db.preferences.get(LOCAL_PROFILE_ID);
        const c = { stateId: loc?.stateId ?? null, locale: p?.locale };
        // Los formatos de voz solo aparecen si el dispositivo los admite de verdad (S24-R03).
        const caps = await lessonCapabilities(p);
        const r = await startOrResume(lessonId, c, undefined, caps);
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
  // El texto visible se recuerda por ejercicio: al cambiar de ejercicio vuelve a ocultarse.
  const [shownFor, setShownFor] = useState<string | null>(null);
  const exKey = cur ? `${cur.exercise.id}:${cur.retry}` : '';
  const showText = shownFor === exKey;
  const setShowText = (v: boolean) => setShownFor(v ? exKey : null);
  useEffect(() => {
    headingRef.current?.focus();
    // Cambiar de ejercicio corta cualquier voz en curso (S23-R03).
    stopAllVoice();
  }, [cur?.exercise.id, cur?.retry]);
  useEffect(() => {
    if (feedback) feedbackRef.current?.focus();
  }, [feedback]);
  const introduced = useRef(false);
  const emitEagle = eagle.emit;
  useEffect(() => {
    if (attempt && !introduced.current) {
      introduced.current = true;
      emitEagle(resumed ? 'return_after_absence' : 'lesson_intro');
    }
  }, [attempt, resumed, emitEagle]);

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
  const translation = locale !== 'en' && question ? (question.translations[locale]?.text ?? null) : null;
  const trVisible = showTr ?? prefs?.showTranslations ?? true;
  const answer = draftToAnswer(ex, draft);
  const progress = attempt.queue.length ? attempt.position / attempt.queue.length : 0;

  const check = async (forced?: 'skip') => {
    const a = forced ? ({ kind: 'skip' } as const) : answer;
    if (!a || busy) return;
    setBusy(true);
    try {
      const out = await submitAnswer(
        attempt.id,
        ex.id,
        a,
        `${attempt.id}:${attempt.position}:${nonce.current}`,
        ctx,
        undefined,
        hints,
      );
      if (out.result.outcome === 'correct') {
        cue('correct', prefs);
        correctRun.current += 1;
        eagle.emit(answerEvent(true, correctRun.current));
      } else if (countsAsAcademicError(out.result.outcome)) {
        cue('incorrect', prefs);
        correctRun.current = 0;
        eagle.emit(answerEvent(false, 0));
      }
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
    setHints(0);
    if (fb?.finished) return finish();
    if (fb) setAttempt(fb.next);
    setFeedback(null);
    setDraft({});
    setShowTr(null);
  };

  const outcome = feedback?.result.outcome;
  const accepted = feedback ? acceptedAnswers(ex, ctx) : [];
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
        {!feedback && (
          <Link
            to="/report/exercise"
            className="btn btn--ghost btn--inline lesson__report"
            data-testid="lesson-report-top"
            state={{
              exerciseId: ex.id,
              questionId: ex.questionId,
              question: ex.prompt,
              userAnswer: answer?.kind === 'text' ? answer.text : undefined,
            }}
          >
            {t('lesson.reportShort')}
          </Link>
        )}
        <Eagle size={40} emotion={eagle.emotion} enter={eagle.enter} />
      </div>

      <main id="main" className="lesson__body stack">
        {resumed && attempt.position > 0 && <p className="notice notice--info">{t('lesson.resumed')}</p>}
        <p className="note">{cur.retry ? t('lesson.retryLater') : instruction}</p>
        <Prompt
          ex={ex}
          draft={draft}
          headingRef={headingRef}
          instruction={instruction}
          translation={translation}
          trVisible={trVisible}
          showText={showText}
          setShowText={setShowText}
        />
        {translation && !HIDES_TRANSLATION.has(ex.kind) && (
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
            {ex.missing === 'official_update' ? (
              <a
                className="btn"
                href="https://www.uscis.gov/citizenship/find-study-materials-and-resources/check-for-test-updates"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('lesson.openTestUpdates')}
              </a>
            ) : (
              <button type="button" className="btn" onClick={() => navigate('/my-state')}>
                {t('lesson.goToMyState')}
              </button>
            )}
          </div>
        ) : (
          <>
            {!feedback && HINTABLE.has(ex.kind) && (
              <div className="row">
                <button
                  type="button"
                  className="btn btn--ghost btn--inline"
                  onClick={() => setHints((h) => h + 1)}
                  disabled={busy}
                  data-testid="lesson-hint"
                >
                  {t('interview.hint')}
                </button>
                {hints > 0 && (
                  <span className="note" data-testid="lesson-hint-text" lang="en">
                    {hintFor(validAnswer(ex, ctx))}
                  </span>
                )}
              </div>
            )}
            <ExerciseView
              ex={ex}
              draft={draft}
              setDraft={setDraft}
              locked={!!feedback || busy}
              onSubmit={() => void check()}
            />
          </>
        )}
      </main>

      <div className={`lesson__foot${feedback ? ` feedback feedback--${tone}` : ''}`}>
        {feedback ? (
          <div ref={feedbackRef} tabIndex={-1} className="stack" role="status">
            <h2 className="feedback__title">{t(`lesson.outcomes.${feedback.result.outcome}`)}</h2>
            {GRADED.has(outcome ?? '') &&
              (accepted.length > 0 ? (
                <div className="feedback__text" data-testid="accepted-answers">
                  <strong>{t('lesson.acceptedAnswers', { count: accepted.length })}</strong>
                  {'requiredCount' in ex && ex.requiredCount > 1 && (
                    <span> {t('lesson.acceptedNeed', { n: ex.requiredCount })}</span>
                  )}
                  <ul className="accepted" lang="en">
                    {accepted.map((forms) => (
                      <li key={forms[0]}>
                        {forms[0]}
                        {forms.length > 1 && <span className="muted"> ({forms.slice(1).join(' · ')})</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="feedback__text" data-testid="accepted-answers">
                  {t('lesson.validAnswer')} <strong lang="en">{validAnswer(ex, ctx)}</strong>
                </p>
              ))}
            {question?.explanation && outcome !== 'ambiguous' && ex.kind !== 'profile_needed' && (
              <p className="feedback__text">
                <strong>{t('lesson.explanation')}:</strong> {loc(question.explanation.quick, locale)}
              </p>
            )}
            {feedback.requeued && <p className="feedback__text">{t('lesson.retryLater')}</p>}
            <Link
              to="/report/exercise"
              className="btn btn--ghost btn--inline"
              data-testid="lesson-report"
              state={{
                exerciseId: ex.id,
                questionId: ex.questionId,
                question: ex.prompt,
                userAnswer: answer?.kind === 'text' ? answer.text : undefined,
                transcript: answer?.kind === 'speech' ? answer.transcript : undefined,
                accepted: validAnswer(ex, ctx),
                outcome: feedback.result.outcome,
              }}
            >
              {t('lesson.report')}
            </Link>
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
