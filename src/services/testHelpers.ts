import type { ExerciseInstance } from '../engines/learning/exercises.ts';
import type { Clock } from '../engines/clock.ts';
import { completeLesson, currentExercise, startOrResume, submitAnswer } from './lessonSession.ts';
import { resolveById, type Answer } from './questions.ts';

/** Ayudas solo para pruebas: respuestas correctas o incorrectas para cualquier tipo de ejercicio. */
const ctx = { stateId: 'CA' };

export function correctAnswer(ex: ExerciseInstance): Answer {
  switch (ex.kind) {
    case 'listen_select':
    case 'listen_missing':
    case 'pronunciation_pick':
    case 'translate':
    case 'audio_match':
      return { kind: 'option', optionId: ex.options.find((o) => o.conceptId)!.id };
    case 'listen_write':
      return { kind: 'text', text: ex.target };
    case 'listen_repeat':
    case 'read_aloud':
      return { kind: 'speech', transcript: ex.target, confidence: 0.9 };
    case 'speak_answer': {
      const q = resolveById(ex.questionId, ctx);
      return {
        kind: 'speech',
        transcript: q.concepts
          .slice(0, ex.requiredCount)
          .map((c) => c.answers[0])
          .join(' and '),
        confidence: 0.9,
      };
    }
    case 'multiple_choice':
      return { kind: 'option', optionId: ex.options.find((o) => o.conceptId)!.id };
    case 'fill_blank':
      return { kind: 'option', optionId: ex.options.find((o) => o.conceptId)!.id };
    case 'true_false':
      return { kind: 'bool', value: ex.isTrue };
    case 'multi_select':
      return {
        kind: 'options',
        optionIds: ex.options
          .filter((o) => o.conceptId)
          .slice(0, ex.requiredCount)
          .map((o) => o.id),
      };
    case 'written_answer': {
      const q = resolveById(ex.questionId, ctx);
      return {
        kind: 'text',
        text: q.concepts
          .slice(0, ex.requiredCount)
          .map((c) => c.answers[0])
          .join(' and '),
      };
    }
    case 'word_order': {
      const left = [...ex.tiles];
      const ids = ex.target.split(/\s+/).map((w) => {
        const i = left.findIndex((tile) => tile.text === w);
        return left.splice(i, 1)[0]!.id;
      });
      return { kind: 'order', tileIds: ids };
    }
    case 'profile_needed':
      return { kind: 'skip' };
  }
}

export function wrongAnswer(ex: ExerciseInstance): Answer {
  switch (ex.kind) {
    case 'listen_select':
    case 'listen_missing':
    case 'pronunciation_pick':
    case 'translate':
    case 'audio_match':
      return { kind: 'option', optionId: ex.options.find((o) => !o.conceptId)!.id };
    case 'listen_write':
      return { kind: 'text', text: 'banana split' };
    case 'listen_repeat':
    case 'read_aloud':
      return { kind: 'speech', transcript: 'banana', confidence: 0.9 };
    case 'speak_answer':
      return { kind: 'speech', transcript: 'banana', confidence: 0.9 };
    case 'multiple_choice':
      return { kind: 'option', optionId: ex.options.find((o) => !o.conceptId)!.id };
    case 'fill_blank':
      return { kind: 'option', optionId: ex.options.find((o) => !o.conceptId)!.id };
    case 'true_false':
      return { kind: 'bool', value: !ex.isTrue };
    case 'multi_select':
      return { kind: 'options', optionIds: ex.options.filter((o) => !o.conceptId).map((o) => o.id) };
    case 'written_answer':
      return { kind: 'text', text: 'banana' };
    case 'word_order':
      return { kind: 'order', tileIds: [...ex.tiles].reverse().map((x) => x.id) };
    case 'profile_needed':
      return { kind: 'skip' };
  }
}

let seq = 0;
/** Juega una lección completa (todas bien salvo que `wrong` indique cuántas fallar al principio). */
export async function playLesson(lessonId: string, clock: Clock, wrong = 0) {
  let { attempt } = await startOrResume(lessonId, ctx, clock);
  let n = 0;
  for (let cur = currentExercise(attempt); cur; cur = currentExercise(attempt)) {
    const ans = n < wrong && !cur.retry ? wrongAnswer(cur.exercise) : correctAnswer(cur.exercise);
    attempt = (await submitAnswer(attempt.id, cur.exercise.id, ans, `p${seq++}`, ctx, clock)).attempt;
    n++;
  }
  return completeLesson(attempt.id, clock);
}
