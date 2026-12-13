import { government, questionById } from '../content/index.ts';
import type { Question } from '../content/schema.ts';
import { evaluate, evaluateSelection } from '../engines/assessment/evaluate.ts';
import type { EvaluationResult } from '../engines/assessment/types.ts';
import type { ExerciseInstance, ResolvedQuestion } from '../engines/learning/exercises.ts';

export interface ProfileContext {
  stateId: string | null;
}

/** Resuelve respuestas dinámicas con el perfil (S13). Nunca inventa un funcionario. */
export function resolveQuestion(q: Question, ctx: ProfileContext): ResolvedQuestion {
  const base: ResolvedQuestion = {
    id: q.id,
    text: q.text,
    requiredCount: q.requiredAnswerCount,
    concepts: q.concepts.map((c) => ({ id: c.id, answers: [c.official, ...c.variants] })),
    distractors: q.distractors,
    allowedKinds: q.compatibleExerciseTypes,
    missingProfileData: null,
  };
  if (!q.dynamicAnswer) return base;
  const state = ctx.stateId ? government.states.find((s) => s.id === ctx.stateId) : undefined;
  if (!state) return { ...base, missingProfileData: 'state' };
  switch (q.dynamicAnswer) {
    case 'state_capital': {
      if (!state.capital) return { ...base, missingProfileData: 'state_capital' };
      const others = government.states.filter((s) => s.id !== state.id && s.capital).map((s) => s.capital as string);
      return {
        ...base,
        concepts: [{ id: `concept.capital.${state.id.toLowerCase()}`, answers: [state.capital] }],
        distractors: others,
      };
    }
    case 'senator':
      return state.senators.length
        ? { ...base, concepts: state.senators.map((s, i) => ({ id: `concept.senator.${i}`, answers: [s] })) }
        : { ...base, missingProfileData: 'senators' };
    case 'governor':
      return state.governor
        ? { ...base, concepts: [{ id: 'concept.governor', answers: [state.governor] }] }
        : { ...base, missingProfileData: 'governor' };
    case 'representative':
      return { ...base, missingProfileData: 'representative' };
  }
}

export function resolveById(id: string, ctx: ProfileContext): ResolvedQuestion {
  const q = questionById.get(id);
  if (!q) throw new Error(`Pregunta desconocida: ${id}`);
  return resolveQuestion(q, ctx);
}

export type Answer =
  | { kind: 'option'; optionId: string }
  | { kind: 'bool'; value: boolean }
  | { kind: 'options'; optionIds: string[] }
  | { kind: 'text'; text: string }
  | { kind: 'order'; tileIds: string[] }
  | { kind: 'skip' };

/** Evalúa un ejercicio con la política que corresponde a su modalidad (S20). */
export function evaluateExercise(ex: ExerciseInstance, answer: Answer, q: ResolvedQuestion): EvaluationResult {
  if (answer.kind === 'skip' || ex.kind === 'profile_needed') {
    return { outcome: 'not_evaluable', matchedConceptIds: [], reason: 'profile_data_missing' };
  }
  switch (ex.kind) {
    case 'multiple_choice': {
      if (answer.kind !== 'option') break;
      const opt = ex.options.find((o) => o.id === answer.optionId);
      return opt?.conceptId
        ? { outcome: 'correct', matchedConceptIds: [opt.conceptId] }
        : { outcome: 'incorrect', matchedConceptIds: [], reason: 'no_match' };
    }
    case 'fill_blank': {
      if (answer.kind !== 'option') break;
      const opt = ex.options.find((o) => o.id === answer.optionId);
      return opt?.conceptId
        ? { outcome: 'correct', matchedConceptIds: [opt.conceptId] }
        : { outcome: 'incorrect', matchedConceptIds: [], reason: 'no_match' };
    }
    case 'true_false':
      if (answer.kind !== 'bool') break;
      return answer.value === ex.isTrue
        ? { outcome: 'correct', matchedConceptIds: [] }
        : { outcome: 'incorrect', matchedConceptIds: [], reason: 'no_match' };
    case 'multi_select': {
      if (answer.kind !== 'options') break;
      const map: Record<string, string> = {};
      for (const o of ex.options) if (o.conceptId) map[o.id] = o.conceptId;
      return evaluateSelection(answer.optionIds, map, ex.requiredCount);
    }
    case 'written_answer':
      if (answer.kind !== 'text') break;
      return evaluate({
        policy: 'civics',
        answer: answer.text,
        concepts: q.concepts,
        requiredCount: q.requiredCount,
        knownWrong: q.distractors,
      });
    case 'word_order': {
      if (answer.kind !== 'order') break;
      const text = answer.tileIds.map((id) => ex.tiles.find((t) => t.id === id)?.text ?? '').join(' ');
      return evaluate({
        policy: 'writing',
        answer: text,
        concepts: [{ id: 'sentence', answers: [ex.target] }],
        requiredCount: 1,
      });
    }
  }
  return { outcome: 'technical_error', matchedConceptIds: [] };
}
