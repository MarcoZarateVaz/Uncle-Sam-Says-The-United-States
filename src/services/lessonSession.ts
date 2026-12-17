import { course, lessonById, questions } from '../content/index.ts';
import { learningConfig } from '../config/learning.ts';
import { db, LOCAL_PROFILE_ID, type ExerciseAttempt, type LessonAttempt } from '../database/db.ts';
import { countsAsAcademicError } from '../engines/assessment/evaluate.ts';
import type { EvaluationResult, Outcome } from '../engines/assessment/types.ts';
import type { Clock } from '../engines/clock.ts';
import { localDate } from '../engines/clock.ts';
import {
  blankCandidates,
  generateExercises,
  type Capabilities,
  type ExerciseInstance,
} from '../engines/learning/exercises.ts';
import { accuracy } from '../engines/learning/path.ts';
import { createRandom } from '../engines/random.ts';
import { newId, systemClock } from './clock.ts';
import { noteAnswer } from './adaptive.ts';
import { evaluateExercise, resolveById, type Answer, type ProfileContext } from './questions.ts';
import { recordWords, wordResults } from './vocabulary.ts';
import { grantLessonRewards, REWARD_TABLES, withRewardsLock } from './gamification.ts';
import { isPerfect, type RewardEntry } from '../engines/gamification/rewards.ts';

/** Máximo de reintentos por respuesta ambigua antes de seguir (S20: nunca un bucle). */
const MAX_AMBIGUOUS_RETRIES = 1;

/** Abre la lección pendiente o crea una nueva (S19: reanudar donde se dejó). */
export async function startOrResume(
  lessonId: string,
  ctx: ProfileContext,
  clock: Clock = systemClock,
  capabilities: Capabilities = { tts: false, asr: false },
): Promise<{ attempt: LessonAttempt; resumed: boolean }> {
  const flat = lessonById.get(lessonId);
  if (!flat) throw new Error(`Lección desconocida: ${lessonId}`);
  return db.transaction('rw', db.lessonAttempts, db.userProgress, async () => {
    const open = await db.lessonAttempts
      .where('[profileId+lessonId]')
      .equals([LOCAL_PROFILE_ID, lessonId])
      .filter((a) => a.completedAt === null && a.contentVersion === course.contentVersion)
      .first();
    if (open) return { attempt: open, resumed: open.position > 0 };

    const lesson = flat.lesson;
    const id = newId();
    const seed = `${lessonId}:${id}`;
    const exercises = generateExercises(
      {
        attemptId: id,
        questions: lesson.questionIds.map((q) => resolveById(q, ctx)),
        kinds: lesson.exerciseTypes,
        count: lesson.exerciseCount,
        multipleChoiceOptions: learningConfig.multipleChoiceOptions,
        wordOrderMaxWords: learningConfig.wordOrderMaxWords,
        vocabulary: questions.flatMap((q) => blankCandidates(q.text)),
        capabilities,
        otherQuestions: questions.filter((q) => !q.dynamicAnswer).map((q) => q.text),
      },
      createRandom(seed),
    );
    const now = clock.now();
    const attempt: LessonAttempt = {
      id,
      profileId: LOCAL_PROFILE_ID,
      lessonId,
      seed,
      startedAt: now,
      completedAt: null,
      localDate: localDate(now, clock.timeZone()),
      exercises,
      queue: exercises.map((e) => ({ exerciseId: e.id, retry: false })),
      position: 0,
      contentVersion: course.contentVersion,
    };
    await db.lessonAttempts.add(attempt);
    const key: [string, string] = [LOCAL_PROFILE_ID, lessonId];
    const progress = await db.userProgress.get(key);
    if (!progress) {
      await db.userProgress.put({
        profileId: LOCAL_PROFILE_ID,
        lessonId,
        status: 'in_progress',
        completedCount: 0,
        bestAccuracy: 0,
        lastAccuracy: 0,
        lastCompletedAt: null,
      });
    } else if (progress.status !== 'in_progress') {
      await db.userProgress.put({ ...progress, status: 'in_progress' });
    }
    return { attempt, resumed: false };
  });
}

export function currentExercise(attempt: LessonAttempt): { exercise: ExerciseInstance; retry: boolean } | null {
  const entry = attempt.queue[attempt.position];
  if (!entry) return null;
  const exercise = attempt.exercises.find((e) => e.id === entry.exerciseId);
  return exercise ? { exercise, retry: entry.retry } : null;
}

function answerText(ex: ExerciseInstance, answer: Answer): string {
  switch (answer.kind) {
    case 'option':
      return 'options' in ex && ex.kind !== 'multi_select'
        ? (ex.options.find((o) => o.id === answer.optionId)?.text ?? '')
        : '';
    case 'speech':
      return answer.transcript;
    case 'options':
      return ex.kind === 'multi_select'
        ? answer.optionIds.map((id) => ex.options.find((o) => o.id === id)?.text ?? '').join(' | ')
        : '';
    case 'bool':
      return String(answer.value);
    case 'text':
      return answer.text;
    case 'order':
      return ex.kind === 'word_order'
        ? answer.tileIds.map((id) => ex.tiles.find((t) => t.id === id)?.text ?? '').join(' ')
        : '';
    case 'skip':
      return '';
  }
}

export interface AnswerOutcome {
  result: EvaluationResult;
  attempt: LessonAttempt;
  advanced: boolean;
  requeued: boolean;
  finished: boolean;
}

/**
 * Registra una respuesta. La clave de idempotencia evita duplicados si el botón se pulsa dos veces
 * o la app se cierra a mitad de guardado (S21).
 */
export async function submitAnswer(
  attemptId: string,
  exerciseId: string,
  answer: Answer,
  idempotencyKey: string,
  ctx: ProfileContext,
  clock: Clock = systemClock,
  hints = 0,
): Promise<AnswerOutcome> {
  return db.transaction('rw', db.lessonAttempts, db.exerciseAttempts, db.vocabulary, db.questionStats, async () => {
    const attempt = await db.lessonAttempts.get(attemptId);
    if (!attempt) throw new Error('Intento de lección no encontrado');
    const previous = await db.exerciseAttempts.get(idempotencyKey);
    if (previous) {
      return {
        result: { outcome: previous.outcome, matchedConceptIds: previous.matchedConceptIds },
        attempt,
        advanced: false,
        requeued: false,
        finished: attempt.position >= attempt.queue.length,
      };
    }
    const entry = attempt.queue[attempt.position];
    if (!entry || entry.exerciseId !== exerciseId || attempt.completedAt !== null) {
      throw new Error('El ejercicio ya no es el actual');
    }
    const exercise = attempt.exercises.find((e) => e.id === exerciseId) as ExerciseInstance;
    let result: EvaluationResult;
    try {
      result = evaluateExercise(exercise, answer, resolveById(exercise.questionId, ctx));
    } catch {
      result = { outcome: 'technical_error', matchedConceptIds: [] };
    }
    const now = clock.now();
    const record: ExerciseAttempt = {
      id: idempotencyKey,
      lessonAttemptId: attemptId,
      exerciseId,
      questionId: exercise.questionId,
      kind: exercise.kind,
      retry: entry.retry,
      answerText: answerText(exercise, answer),
      outcome: result.outcome,
      matchedConceptIds: result.matchedConceptIds,
      answeredAt: now,
      localDate: localDate(now, clock.timeZone()),
      mode: 'learn',
      ...(hints > 0 ? { hints } : {}),
    };
    await db.exerciseAttempts.add(record);
    await noteAnswer({ questionId: exercise.questionId, kind: exercise.kind, outcome: result.outcome, hints }, clock);
    await recordWords(wordResults(exercise, answer, result), {
      questionId: exercise.questionId,
      now,
      today: record.localDate,
    });

    let advanced = true;
    if (result.outcome === 'ambiguous') {
      const ambiguous = await db.exerciseAttempts
        .where('lessonAttemptId')
        .equals(attemptId)
        .filter((a) => a.exerciseId === exerciseId && a.retry === entry.retry && a.outcome === 'ambiguous')
        .count();
      advanced = ambiguous > MAX_AMBIGUOUS_RETRIES;
    }
    // Un error vuelve una sola vez antes de terminar (S19); nunca en bucle.
    const requeued = countsAsAcademicError(result.outcome) && !entry.retry;
    const queue = requeued ? [...attempt.queue, { exerciseId, retry: true }] : attempt.queue;
    const next: LessonAttempt = { ...attempt, queue, position: advanced ? attempt.position + 1 : attempt.position };
    await db.lessonAttempts.put(next);
    return { result, attempt: next, advanced, requeued, finished: next.position >= next.queue.length };
  });
}

export interface LessonSummary {
  attemptId: string;
  lessonId: string;
  total: number;
  evaluable: number;
  correct: number;
  errors: number;
  notCounted: number;
  accuracy: number;
  durationMs: number;
  reviewQuestionIds: string[];
  completedAt: number | null;
}

const NOT_COUNTED: Outcome[] = ['not_evaluable', 'technical_error', 'ambiguous'];

/** Resumen desde los intentos guardados: siempre se puede recalcular (S21). */
export async function summarize(attemptId: string): Promise<LessonSummary | null> {
  const attempt = await db.lessonAttempts.get(attemptId);
  if (!attempt) return null;
  const rows = await db.exerciseAttempts.where('lessonAttemptId').equals(attemptId).sortBy('answeredAt');
  // La precisión se mide con el último resultado del primer paso de cada ejercicio (sin contar repeticiones).
  const firstPass = new Map<string, ExerciseAttempt>();
  for (const r of rows) if (!r.retry) firstPass.set(r.exerciseId, r);
  const finals = [...firstPass.values()];
  const evaluable = finals.filter((r) => !NOT_COUNTED.includes(r.outcome));
  const correct = evaluable.filter((r) => r.outcome === 'correct').length;
  const errors = evaluable.filter((r) => countsAsAcademicError(r.outcome));
  const end = attempt.completedAt ?? rows.at(-1)?.answeredAt ?? attempt.startedAt;
  return {
    attemptId,
    lessonId: attempt.lessonId,
    total: attempt.exercises.length,
    evaluable: evaluable.length,
    correct,
    errors: errors.length,
    notCounted: finals.length - evaluable.length,
    accuracy: accuracy(correct, evaluable.length),
    durationMs: Math.max(0, end - attempt.startedAt),
    reviewQuestionIds: [...new Set(errors.map((r) => r.questionId))],
    completedAt: attempt.completedAt,
  };
}

/** Cierra la lección una sola vez: progreso, día de estudio y estado de la ruta (S18, S31). */
export interface CompletionResult extends LessonSummary {
  /** Premios aplicados en esta llamada (vacío si ya se había completado: V02). */
  rewards: RewardEntry[];
}

export async function completeLesson(attemptId: string, clock: Clock = systemClock): Promise<CompletionResult> {
  const rewards = await withRewardsLock(() =>
    db.transaction('rw', [...REWARD_TABLES.map((t) => db.table(t)), db.userProgress], async () => {
      const attempt = await db.lessonAttempts.get(attemptId);
      if (!attempt) throw new Error('Intento de lección no encontrado');
      if (attempt.completedAt !== null) return [];
      if (attempt.position < attempt.queue.length) throw new Error('La lección aún tiene ejercicios');
      const now = clock.now();
      const day = localDate(now, clock.timeZone());
      const pre = (await summarize(attemptId)) as LessonSummary;
      const closed = {
        ...attempt,
        completedAt: now,
        completedLocalDate: day,
        perfect: isPerfect(pre.evaluable, pre.errors),
      };
      await db.lessonAttempts.put(closed);
      const summary = (await summarize(attemptId)) as LessonSummary;
      const key: [string, string] = [LOCAL_PROFILE_ID, attempt.lessonId];
      const prev = await db.userProgress.get(key);
      await db.userProgress.put({
        profileId: LOCAL_PROFILE_ID,
        lessonId: attempt.lessonId,
        status: 'completed',
        completedCount: (prev?.completedCount ?? 0) + 1,
        bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, summary.accuracy),
        lastAccuracy: summary.accuracy,
        lastCompletedAt: now,
      });
      const existing = await db.studyDays.get(day);
      await db.studyDays.put({
        localDate: day,
        lessonsCompleted: (existing?.lessonsCompleted ?? 0) + 1,
        exercisesAnswered: (existing?.exercisesAnswered ?? 0) + summary.total,
      });
      return grantLessonRewards(closed, summary, existing?.lessonsCompleted ?? 0, { now, day });
    }),
  );
  return { ...((await summarize(attemptId)) as LessonSummary), rewards };
}
