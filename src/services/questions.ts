import { federalAnswer, governmentOn, questionById, stateOfficialsOn } from '../content/index.ts';
import type { Question } from '../content/schema.ts';
import { evaluate, evaluateSelection } from '../engines/assessment/evaluate.ts';
import type { EvaluationResult } from '../engines/assessment/types.ts';
import type { ExerciseInstance, ResolvedQuestion, TextKind } from '../engines/learning/exercises.ts';
import { alignWords } from '../engines/speech/align.ts';
import type { Locale } from '../content/schema.ts';

export interface ProfileContext {
  stateId: string | null;
  /** Idioma de la interfaz: da la traducción para el formato «traducir». */
  locale?: Locale;
  /** Fecha (AAAA-MM-DD) con la que se resuelven los cargos; por defecto, hoy. Permite probar los cambios de mandato. */
  today?: string;
}

/** Resuelve respuestas dinámicas con el perfil (S13). Nunca inventa un funcionario. */
export function resolveQuestion(q: Question, ctx: ProfileContext): ResolvedQuestion {
  const base: ResolvedQuestion = {
    id: q.id,
    text: q.text,
    requiredCount: q.requiredAnswerCount,
    concepts: q.concepts.map((c) => ({ id: c.id, answers: [c.official, ...c.variants] })),
    distractors: q.distractors,
    allowedKinds: q.compatibleExerciseTypes.filter((k): k is TextKind =>
      ['multiple_choice', 'true_false', 'multi_select', 'fill_blank', 'written_answer', 'word_order'].includes(k),
    ),
    missingProfileData: null,
  };
  const tr = ctx.locale && ctx.locale !== 'en' ? q.translations[ctx.locale]?.text : undefined;
  if (tr) base.translation = tr;
  // Respuesta que cambia con elecciones o nombramientos y aún no está verificada: nunca se califica (S13).
  if (q.answerSource === 'testupdates') {
    const fed = q.officialKey ? federalAnswer(q.officialKey, ctx.today) : null;
    if (!fed) return { ...base, missingProfileData: 'official_update' };
    return {
      ...base,
      concepts: [{ id: `concept.official.${q.officialKey}`, answers: fed.answers }],
      distractors: fed.distractors,
    };
  }
  if (!q.dynamicAnswer) return base;
  const government = governmentOn(ctx.today);
  const state = ctx.stateId ? government.states.find((s) => s.id === ctx.stateId) : undefined;
  const terms = ctx.stateId ? stateOfficialsOn(ctx.stateId, ctx.today) : { governor: null, senators: [] };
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
      return terms.senators.length
        ? {
            ...base,
            concepts: terms.senators.map((s, i) => ({
              id: `concept.senator.${i}`,
              answers: [s.name, ...(s.variants ?? [])],
            })),
          }
        : { ...base, missingProfileData: 'senators' };
    case 'governor':
      return terms.governor
        ? {
            ...base,
            concepts: [{ id: 'concept.governor', answers: [terms.governor.name, ...(terms.governor.variants ?? [])] }],
          }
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
  /** Transcripción final del reconocimiento de voz; nunca se guarda audio (S53). */
  | { kind: 'speech'; transcript: string; confidence: number | null }
  /** Saltar: sin dato del perfil o sin voz disponible. Nunca es un fallo académico. */
  | { kind: 'skip'; reason?: 'speech_unavailable' };

/** Exactitud mínima de transcripción para dar por buena una lectura o repetición. */
const SPEECH_PARTIAL_AT = 0.6;

function pronunciationResult(target: string, transcript: string, confidence: number | null): EvaluationResult {
  if (!transcript.trim()) return { outcome: 'not_evaluable', matchedConceptIds: [], reason: 'empty' };
  const a = alignWords(target, transcript, { final: true, confidence });
  if (a.transcriptionAccuracy === 1) return { outcome: 'correct', matchedConceptIds: [] };
  // Un reconocimiento de baja confianza no permite afirmar un fallo (S22): se pide otro intento.
  if (a.words.some((w) => w.state === 'uncertain')) return { outcome: 'ambiguous', matchedConceptIds: [] };
  if (a.transcriptionAccuracy >= SPEECH_PARTIAL_AT)
    return { outcome: 'partial', matchedConceptIds: [], reason: 'partial_overlap' };
  return { outcome: 'incorrect', matchedConceptIds: [], reason: 'no_match' };
}

function optionResult(options: { id: string; conceptId: string | null }[], optionId: string): EvaluationResult {
  const opt = options.find((o) => o.id === optionId);
  return opt?.conceptId
    ? { outcome: 'correct', matchedConceptIds: [opt.conceptId] }
    : { outcome: 'incorrect', matchedConceptIds: [], reason: 'no_match' };
}

/** Evalúa un ejercicio con la política que corresponde a su modalidad (S20). */
export function evaluateExercise(ex: ExerciseInstance, answer: Answer, q: ResolvedQuestion): EvaluationResult {
  if (answer.kind === 'skip' || ex.kind === 'profile_needed') {
    return {
      outcome: 'not_evaluable',
      matchedConceptIds: [],
      reason: answer.kind === 'skip' && answer.reason ? answer.reason : 'profile_data_missing',
    };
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
    case 'listen_select':
    case 'listen_missing':
    case 'pronunciation_pick':
    case 'translate':
    case 'audio_match':
      if (answer.kind !== 'option') break;
      return optionResult(ex.options, answer.optionId);
    case 'listen_write':
      if (answer.kind !== 'text') break;
      return evaluate({
        policy: 'dictation',
        answer: answer.text,
        concepts: [{ id: 'dictation', answers: [ex.target] }],
        requiredCount: 1,
      });
    case 'listen_repeat':
    case 'read_aloud':
      if (answer.kind !== 'speech') break;
      return pronunciationResult(ex.target, answer.transcript, answer.confidence);
    case 'speak_answer': {
      // Hablado o escrito, la respuesta se evalúa con la política de civismo (S20).
      const text = answer.kind === 'speech' ? answer.transcript : answer.kind === 'text' ? answer.text : null;
      if (text === null) break;
      return evaluate({
        policy: 'civics',
        answer: text,
        concepts: q.concepts,
        requiredCount: q.requiredCount,
        knownWrong: q.distractors,
      });
    }
  }
  return { outcome: 'technical_error', matchedConceptIds: [] };
}
