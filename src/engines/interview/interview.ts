import type { Outcome } from '../assessment/types.ts';
import type { Random } from '../random.ts';

/**
 * Simulador de entrevista de naturalización (S40). Puro: recibe preguntas ya resueltas y reglas verificadas.
 * Distingue la simulación con formato oficial (modo realista) del entrenamiento (el resto), que se etiqueta como tal (S41-R02).
 * Nunca afirma que la persona aprobará una entrevista real.
 */
/** Circunstancias especiales de edad y residencia que cambian el formato (S40-R03). 65/20 va aparte (lista reducida). */
export const EXEMPTIONS = ['none', 'age5020', 'age5515'] as const;
export type Exemption = (typeof EXEMPTIONS)[number];

export const MODE_IDS = [
  'guided',
  'beginner',
  'hints',
  'written',
  'verbal',
  'advanced',
  'random',
  'adaptive',
  'realistic',
  'timed',
] as const;
export type ModeId = (typeof MODE_IDS)[number];

export type Part = 'greeting' | 'civics' | 'reading' | 'writing';

export interface ModeConfig {
  id: ModeId;
  parts: Part[];
  hints: boolean;
  translation: boolean;
  /** Muestra la respuesta modelo tras fallar. */
  showAnswer: boolean;
  feedback: 'each' | 'end';
  civics: 'sequence' | 'random' | 'adaptive';
  /** Sigue el formato oficial (número de preguntas y parada anticipada): solo el modo realista. */
  official: boolean;
  /** Solo se oye la pregunta: el texto no se muestra. */
  audioOnly: boolean;
  /** Número de preguntas de civismo: `null` = las de la versión (S40-R03). */
  civicsCount: number | null;
  timed: boolean;
}

const base = {
  hints: false,
  translation: false,
  showAnswer: true,
  feedback: 'each',
  civics: 'random',
  official: false,
  audioOnly: false,
  civicsCount: null,
  timed: false,
} as const;
const ALL: Part[] = ['greeting', 'civics', 'reading', 'writing'];

export const MODES: Record<ModeId, ModeConfig> = {
  guided: { ...base, id: 'guided', parts: ALL, translation: true, hints: true, civics: 'sequence', civicsCount: 5 },
  beginner: { ...base, id: 'beginner', parts: ['greeting', 'civics'], translation: true, hints: true, civicsCount: 3 },
  hints: { ...base, id: 'hints', parts: ALL, hints: true },
  written: { ...base, id: 'written', parts: ['civics', 'reading', 'writing'] },
  verbal: { ...base, id: 'verbal', parts: ['greeting', 'civics'], audioOnly: true },
  advanced: { ...base, id: 'advanced', parts: ALL, showAnswer: false, feedback: 'end' },
  random: { ...base, id: 'random', parts: ALL },
  adaptive: { ...base, id: 'adaptive', parts: ALL, civics: 'adaptive', hints: true },
  realistic: { ...base, id: 'realistic', parts: ALL, showAnswer: false, feedback: 'end', official: true },
  timed: { ...base, id: 'timed', parts: ALL, showAnswer: false, feedback: 'end', timed: true },
};

export interface PlanItem {
  id: string;
  part: Part;
  /** Texto en inglés que oye (y, salvo modo solo audio, lee) la persona. */
  prompt: string;
  /** Respuestas aceptadas (conceptos) y cuántas se necesitan. */
  concepts: { id: string; answers: string[] }[];
  requiredCount: number;
  category: string;
  /** Pregunta del banco, para registrar la respuesta en el aprendizaje adaptativo. */
  questionId?: string;
  /** Escritura: la frase se dicta y se escribe tal cual. */
  dictation?: boolean;
  /** Lectura: frase que se lee antes de contestar `prompt`. */
  passage?: string;
  knownWrong?: string[];
}

export interface CivicsPick {
  id: string;
  text: string;
  category: string;
  concepts: { id: string; answers: string[] }[];
  requiredCount: number;
  distractors?: string[];
}

export interface Sentences {
  reading: { id: string; sentence: string; question: string; answers: string[] }[];
  writing: { id: string; sentence: string }[];
  greeting: { prompt: string; answers: string[] };
}

export interface PlanInput {
  mode: ModeId;
  /** Preguntas ya ordenadas según el modo (secuencia, azar con semilla o por prioridad adaptativa). */
  civics: CivicsPick[];
  /** Preguntas de civismo de la versión (`asked` del simulacro). */
  officialAsked: number;
  sentences: Sentences;
  rnd: Random;
  /** 50/20 y 55/15: sin examen de inglés (lectura y escritura); el civismo se mantiene (S40-R03). */
  englishWaived?: boolean;
}

export function buildPlan(i: PlanInput): PlanItem[] {
  const cfg = MODES[i.mode];
  const items: PlanItem[] = [];
  for (const part of cfg.parts) {
    if (i.englishWaived && (part === 'reading' || part === 'writing')) continue;
    if (part === 'greeting') {
      items.push({
        id: 'greeting',
        part,
        prompt: i.sentences.greeting.prompt,
        concepts: [{ id: 'greeting', answers: i.sentences.greeting.answers }],
        requiredCount: 1,
        category: 'greeting',
      });
    } else if (part === 'civics') {
      const n = cfg.civicsCount ?? i.officialAsked;
      for (const q of i.civics.slice(0, n)) {
        items.push({
          id: q.id,
          part,
          prompt: q.text,
          concepts: q.concepts,
          requiredCount: q.requiredCount,
          category: q.category,
          questionId: q.id,
          knownWrong: q.distractors,
        });
      }
    } else if (part === 'reading') {
      for (const r of i.rnd.shuffle(i.sentences.reading).slice(0, 2)) {
        items.push({
          id: r.id,
          part,
          passage: r.sentence,
          prompt: r.question,
          concepts: [{ id: r.id, answers: r.answers }],
          requiredCount: 1,
          category: 'reading',
        });
      }
    } else {
      for (const w of i.rnd.shuffle(i.sentences.writing).slice(0, 1)) {
        items.push({
          id: w.id,
          part,
          prompt: w.sentence,
          concepts: [{ id: w.id, answers: [w.sentence] }],
          requiredCount: 1,
          category: 'writing',
          dictation: true,
        });
      }
    }
  }
  return items;
}

export { hintFor } from '../learning/hint.ts';

export interface ItemResult {
  itemId: string;
  part: Part;
  category: string;
  outcome: Outcome;
  ms: number;
  hints: number;
  repeats: number;
  /** La pregunta se presentó solo con audio (comprensión auditiva). */
  audioOnly: boolean;
  /** La respuesta se dio hablando (reconocimiento de voz del navegador): confianza que informó, si la hay. */
  voice?: { confidence: number | null };
}

const isCorrect = (o: Outcome) => o === 'correct';
const isMiss = (o: Outcome) => o === 'incorrect' || o === 'partial';

export interface InterviewSummary {
  correct: number;
  incorrect: number;
  incomplete: number;
  omitted: number;
  notEvaluable: number;
  listening: { items: number; correct: number } | null;
  /** Reconocimiento de voz: `null` si ninguna respuesta se dio hablando. Un fallo del reconocimiento nunca cuenta como error académico. */
  speech: { items: number; correct: number; avgConfidence: number | null } | null;
  byCategory: Record<string, { asked: number; correct: number }>;
  durationMs: number;
  weak: string[];
  recommendations: ('review' | 'errors' | 'listening' | 'reading' | 'writing' | 'conversation')[];
  /** Solo en simulaciones de formato oficial: `null` en entrenamiento. Es un resultado de práctica, no un pronóstico. */
  practiceResult: 'met' | 'not_met' | 'incomplete' | null;
}

export function summarize(
  plan: PlanItem[],
  results: ItemResult[],
  opts: { official: boolean; passAt: number; asked: number },
): InterviewSummary {
  const answered = new Set(results.map((r) => r.itemId));
  const byCategory: InterviewSummary['byCategory'] = {};
  for (const r of results) {
    if (r.outcome === 'not_evaluable' || r.outcome === 'technical_error') continue;
    const c = (byCategory[r.category] ??= { asked: 0, correct: 0 });
    c.asked++;
    if (isCorrect(r.outcome)) c.correct++;
  }
  const audio = results.filter((r) => r.audioOnly && r.outcome !== 'technical_error');
  const civics = results.filter(
    (r) => r.part === 'civics' && (isCorrect(r.outcome) || isMiss(r.outcome) || r.outcome === 'incomplete'),
  );
  const civicsCorrect = civics.filter((r) => isCorrect(r.outcome)).length;
  const voiced = results.filter((r) => r.voice && r.outcome !== 'technical_error');
  const confs = voiced.map((r) => r.voice?.confidence).filter((c): c is number => typeof c === 'number');
  const avgConfidence = confs.length ? Math.round((confs.reduce((a, b) => a + b, 0) / confs.length) * 100) / 100 : null;
  const weak = Object.entries(byCategory)
    .filter(([, c]) => c.asked > 0 && c.correct / c.asked < 0.5)
    .map(([k]) => k);
  const rec = new Set<InterviewSummary['recommendations'][number]>();
  if (results.some((r) => r.part === 'civics' && !isCorrect(r.outcome) && r.outcome !== 'not_evaluable'))
    rec.add('errors');
  if (weak.some((w) => w !== 'reading' && w !== 'writing' && w !== 'greeting')) rec.add('review');
  if (weak.includes('reading')) rec.add('reading');
  if (weak.includes('writing')) rec.add('writing');
  if (audio.length > 0 && audio.filter((r) => isCorrect(r.outcome)).length / audio.length < 0.5) rec.add('listening');
  if (weak.includes('greeting')) rec.add('conversation');
  return {
    correct: results.filter((r) => isCorrect(r.outcome)).length,
    incorrect: results.filter((r) => isMiss(r.outcome)).length,
    incomplete: results.filter((r) => r.outcome === 'incomplete' || r.outcome === 'ambiguous').length,
    omitted: plan.filter((p) => !answered.has(p.id)).length,
    notEvaluable: results.filter((r) => r.outcome === 'not_evaluable' || r.outcome === 'technical_error').length,
    listening: audio.length ? { items: audio.length, correct: audio.filter((r) => isCorrect(r.outcome)).length } : null,
    speech: voiced.length
      ? { items: voiced.length, correct: voiced.filter((r) => isCorrect(r.outcome)).length, avgConfidence }
      : null,
    byCategory,
    durationMs: results.reduce((s, r) => s + r.ms, 0),
    weak,
    recommendations: [...rec],
    practiceResult: !opts.official
      ? null
      : civicsCorrect >= opts.passAt
        ? 'met'
        : civics.length >= opts.asked || civics.length - civicsCorrect > opts.asked - opts.passAt
          ? 'not_met'
          : 'incomplete',
  };
}

/** Parada anticipada de un examinador en formato oficial: al llegar al mínimo de aciertos o cuando ya no se alcanza. */
export function civicsDecided(results: ItemResult[], limits: { asked: number; passAt: number }): boolean {
  const civics = results.filter(
    (r) => r.part === 'civics' && r.outcome !== 'not_evaluable' && r.outcome !== 'technical_error',
  );
  const ok = civics.filter((r) => isCorrect(r.outcome)).length;
  return ok >= limits.passAt || civics.length - ok > limits.asked - limits.passAt || civics.length >= limits.asked;
}
