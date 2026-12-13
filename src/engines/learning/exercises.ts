import type { ConceptSpec } from '../assessment/types.ts';
import type { Random } from '../random.ts';

export type ExerciseKind =
  'multiple_choice' | 'true_false' | 'multi_select' | 'fill_blank' | 'written_answer' | 'word_order' | 'profile_needed';

export interface Option {
  id: string;
  text: string;
  conceptId: string | null;
}

interface Base {
  id: string;
  questionId: string;
  prompt: string;
}

export type ExerciseInstance =
  | (Base & { kind: 'multiple_choice'; options: Option[] })
  | (Base & { kind: 'true_false'; proposed: string; isTrue: boolean })
  | (Base & { kind: 'multi_select'; options: Option[]; requiredCount: number })
  /** Completar: la pregunta en inglés con una palabra oculta (S19, formato 4). */
  | (Base & { kind: 'fill_blank'; before: string; after: string; options: Option[]; answer: string })
  | (Base & { kind: 'written_answer'; requiredCount: number })
  | (Base & { kind: 'word_order'; tiles: Option[]; target: string })
  | (Base & { kind: 'profile_needed'; missing: string });

/** Contenido mínimo que el generador necesita de una pregunta, con respuestas dinámicas ya resueltas. */
export interface ResolvedQuestion {
  id: string;
  text: string;
  requiredCount: number;
  concepts: ConceptSpec[];
  distractors: string[];
  allowedKinds: Exclude<ExerciseKind, 'profile_needed'>[];
  /** Si la respuesta depende del perfil y falta el dato (S13). */
  missingProfileData: string | null;
}

export interface LessonPlan {
  questions: ResolvedQuestion[];
  kinds: readonly Exclude<ExerciseKind, 'profile_needed'>[];
  count: number;
  attemptId: string;
  multipleChoiceOptions: number;
  wordOrderMaxWords: number;
  /** Palabras de otras preguntas para los distractores de «completar». */
  vocabulary?: string[];
}

const BLANK_STOPWORDS = new Set([
  'what',
  'who',
  'when',
  'where',
  'which',
  'why',
  'how',
  'does',
  'did',
  'the',
  'and',
  'are',
  'was',
  'were',
  'have',
  'has',
  'with',
  'from',
  'that',
  'this',
  'your',
  'name',
  'one',
]);

/** Palabras candidatas para ocultar: de contenido, sin signos, de 4 letras o más. */
export function blankCandidates(text: string): string[] {
  return text
    .split(/\s+/)
    .map((w) => w.replace(/[^A-Za-z'-]/g, ''))
    .filter((w) => w.length >= 4 && !BLANK_STOPWORDS.has(w.toLowerCase()));
}

function wordCount(s: string): number {
  return s.split(/\s+/).filter(Boolean).length;
}

/**
 * Genera ejercicios a partir de preguntas y conceptos (S19: no programar cada pregunta).
 * Determinista para una semilla dada (S41).
 */
export function generateExercises(plan: LessonPlan, rnd: Random): ExerciseInstance[] {
  const out: ExerciseInstance[] = [];
  let pool: ResolvedQuestion[] = [];
  let lastKind: ExerciseKind | null = null;
  for (let i = 0; i < plan.count; i++) {
    if (pool.length === 0) pool = rnd.shuffle(plan.questions);
    const q = pool.shift() as ResolvedQuestion;
    const id = `${plan.attemptId}:${i}`;
    if (q.missingProfileData) {
      out.push({ id, questionId: q.id, prompt: q.text, kind: 'profile_needed', missing: q.missingProfileData });
      continue;
    }
    let kinds = plan.kinds.filter((k) => q.allowedKinds.includes(k));
    kinds = kinds.filter((k) => {
      if (k === 'multi_select') return q.concepts.length >= 2 && q.distractors.length >= 2;
      if (k === 'multiple_choice' || k === 'true_false') return q.distractors.length >= 1 && q.concepts.length >= 1;
      if (k === 'word_order') return wordCount(q.text) <= plan.wordOrderMaxWords;
      if (k === 'fill_blank') return blankCandidates(q.text).length > 0 && distinctVocab(plan, q.text).length >= 2;
      return q.concepts.length >= 1;
    });
    if (kinds.length === 0) continue;
    const varied = kinds.length > 1 ? kinds.filter((k) => k !== lastKind) : kinds;
    const kind = rnd.pick(varied);
    lastKind = kind;
    out.push(build(kind, q, id, plan, rnd));
  }
  return out;
}

function distinctVocab(plan: LessonPlan, text: string): string[] {
  const own = new Set(text.toLowerCase().split(/\W+/));
  return [...new Set((plan.vocabulary ?? []).filter((w) => !own.has(w.toLowerCase())))];
}

function build(
  kind: Exclude<ExerciseKind, 'profile_needed'>,
  q: ResolvedQuestion,
  id: string,
  plan: LessonPlan,
  rnd: Random,
): ExerciseInstance {
  const base = { id, questionId: q.id, prompt: q.text };
  switch (kind) {
    case 'multiple_choice': {
      // Una respuesta válida al azar; ninguna otra válida como distractor (S12).
      const concept = rnd.pick(q.concepts);
      const correct: Option = { id: 'ok', text: concept.answers[0] as string, conceptId: concept.id };
      const wrong = rnd
        .shuffle(q.distractors)
        .slice(0, plan.multipleChoiceOptions - 1)
        .map((text, n) => ({ id: `x${n}`, text, conceptId: null }));
      return { ...base, kind, options: rnd.shuffle([correct, ...wrong]) };
    }
    case 'true_false': {
      const isTrue = rnd.next() < 0.5;
      const proposed = isTrue ? (rnd.pick(q.concepts).answers[0] as string) : rnd.pick(q.distractors);
      return { ...base, kind, proposed, isTrue };
    }
    case 'multi_select': {
      const required = Math.min(Math.max(q.requiredCount, 2), q.concepts.length);
      const right = rnd.shuffle(q.concepts).slice(0, Math.min(q.concepts.length, required + 1));
      const wrong = rnd.shuffle(q.distractors).slice(0, 2);
      const options: Option[] = [
        ...right.map((c, n) => ({ id: `ok${n}`, text: c.answers[0] as string, conceptId: c.id })),
        ...wrong.map((text, n) => ({ id: `x${n}`, text, conceptId: null })),
      ];
      return { ...base, kind, options: rnd.shuffle(options), requiredCount: required };
    }
    case 'fill_blank': {
      const words = q.text.split(/\s+/);
      const answer = rnd.pick(blankCandidates(q.text));
      const at = words.findIndex((w) => w.replace(/[^A-Za-z'-]/g, '') === answer);
      const raw = words[at] as string;
      const suffix = raw.slice(raw.indexOf(answer) + answer.length);
      const prefix = raw.slice(0, raw.indexOf(answer));
      const wrong = rnd
        .shuffle(distinctVocab(plan, q.text))
        .slice(0, Math.min(3, plan.multipleChoiceOptions - 1))
        .map((text, n) => ({ id: `x${n}`, text, conceptId: null }));
      return {
        ...base,
        kind,
        before: [...words.slice(0, at), prefix].join(' ').trimEnd(),
        after: [suffix, ...words.slice(at + 1)].join(' ').trim(),
        options: rnd.shuffle([{ id: 'ok', text: answer, conceptId: 'blank' }, ...wrong]),
        answer,
      };
    }
    case 'word_order': {
      const words = q.text.split(/\s+/).filter(Boolean);
      let tiles = words.map((text, n) => ({ id: `w${n}`, text, conceptId: null }));
      for (let tries = 0; tries < 5 && tiles.map((t) => t.text).join(' ') === q.text; tries++)
        tiles = rnd.shuffle(tiles);
      return { ...base, kind, tiles, target: q.text };
    }
    case 'written_answer':
      return { ...base, kind, requiredCount: q.requiredCount };
  }
}
