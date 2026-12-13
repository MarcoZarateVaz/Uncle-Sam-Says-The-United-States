import type { ConceptSpec } from '../assessment/types.ts';
import type { Random } from '../random.ts';

export type TextKind =
  'multiple_choice' | 'true_false' | 'multi_select' | 'fill_blank' | 'written_answer' | 'word_order';
/** Formatos de escucha y voz de S19 (9–16 y 24). Necesitan síntesis (TTS) o reconocimiento (ASR). */
export type AudioKind =
  | 'listen_select'
  | 'listen_write'
  | 'listen_repeat'
  | 'read_aloud'
  | 'speak_answer'
  | 'listen_missing'
  | 'translate'
  | 'pronunciation_pick'
  | 'audio_match';
export type ExerciseKind = TextKind | AudioKind | 'profile_needed';
export type GeneratedKind = Exclude<ExerciseKind, 'profile_needed'>;

export interface Capabilities {
  /** Hay síntesis de voz en inglés. */
  tts: boolean;
  /** Hay reconocimiento de voz y la persona no lo desactivó. */
  asr: boolean;
}

/** Qué necesita cada formato y a qué formato escrito cae si falta (S24: nunca bloquear). */
export const KIND_NEEDS: Record<AudioKind, { needs: 'tts' | 'asr' | 'translation'; fallback: TextKind }> = {
  listen_select: { needs: 'tts', fallback: 'multiple_choice' },
  listen_write: { needs: 'tts', fallback: 'written_answer' },
  listen_repeat: { needs: 'asr', fallback: 'word_order' },
  read_aloud: { needs: 'asr', fallback: 'word_order' },
  speak_answer: { needs: 'asr', fallback: 'written_answer' },
  listen_missing: { needs: 'tts', fallback: 'fill_blank' },
  translate: { needs: 'translation', fallback: 'multiple_choice' },
  pronunciation_pick: { needs: 'tts', fallback: 'fill_blank' },
  audio_match: { needs: 'tts', fallback: 'multiple_choice' },
};

export function isAudioKind(k: ExerciseKind): k is AudioKind {
  return k in KIND_NEEDS;
}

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
  | (Base & { kind: 'profile_needed'; missing: string })
  /** 9 · Escuchar la pregunta y elegir la respuesta. */
  | (Base & { kind: 'listen_select'; audio: string; options: Option[] })
  /** 10 · Dictado: escuchar una respuesta corta y escribirla. */
  | (Base & { kind: 'listen_write'; audio: string; target: string })
  /** 11 · Escuchar y repetir la pregunta en voz alta. */
  | (Base & { kind: 'listen_repeat'; target: string })
  /** 12 · Leer en voz alta la pregunta escrita. */
  | (Base & { kind: 'read_aloud'; target: string })
  /** 13 · Responder hablando (se evalúa como una respuesta escrita). */
  | (Base & { kind: 'speak_answer'; requiredCount: number })
  /** 14 · Escuchar la frase e identificar la palabra que falta. */
  | (Base & { kind: 'listen_missing'; audio: string; before: string; after: string; options: Option[]; answer: string })
  /** 15 · Traducir: elegir la pregunta en inglés que corresponde a la traducción. */
  | (Base & { kind: 'translate'; source: string; options: Option[] })
  /** 16 · Reconocer una pronunciación: qué palabra se oyó. */
  | (Base & { kind: 'pronunciation_pick'; audio: string; options: Option[] })
  /** 24 · Asociación auditiva: a qué pregunta responde lo que se oye. */
  | (Base & { kind: 'audio_match'; audio: string; options: Option[] });

/** Contenido mínimo que el generador necesita de una pregunta, con respuestas dinámicas ya resueltas. */
export interface ResolvedQuestion {
  id: string;
  text: string;
  requiredCount: number;
  concepts: ConceptSpec[];
  distractors: string[];
  allowedKinds: TextKind[];
  /** Traducción de la pregunta al idioma de la interfaz, si existe (formato 15). */
  translation?: string;
  /** Si la respuesta depende del perfil y falta el dato (S13). */
  missingProfileData: string | null;
}

export interface LessonPlan {
  questions: ResolvedQuestion[];
  kinds: readonly GeneratedKind[];
  /** Capacidades del dispositivo: sin ellas, los formatos de audio caen a su versión escrita. */
  capabilities?: Capabilities;
  /** Textos de otras preguntas, para distractores de traducción y asociación auditiva. */
  otherQuestions?: string[];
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
    const caps = plan.capabilities ?? { tts: false, asr: false };
    const usable = (k: GeneratedKind): GeneratedKind => {
      if (!isAudioKind(k)) return k;
      const { needs, fallback } = KIND_NEEDS[k];
      const ok = needs === 'translation' ? Boolean(q.translation) : caps[needs];
      return ok ? k : fallback;
    };
    let kinds = [...new Set(plan.kinds.map(usable))].filter((k) =>
      q.allowedKinds.includes(isAudioKind(k) ? KIND_NEEDS[k].fallback : k),
    );
    kinds = kinds.filter((k) => {
      if (k === 'multi_select') return q.concepts.length >= 2 && q.distractors.length >= 2;
      if (k === 'multiple_choice' || k === 'true_false') return q.distractors.length >= 1 && q.concepts.length >= 1;
      if (k === 'word_order') return wordCount(q.text) <= plan.wordOrderMaxWords;
      if (k === 'fill_blank' || k === 'listen_missing' || k === 'pronunciation_pick')
        return blankCandidates(q.text).length > 0 && distinctVocab(plan, q.text).length >= 2;
      if (k === 'listen_select') return q.distractors.length >= 1 && q.concepts.length >= 1;
      if (k === 'translate' || k === 'audio_match')
        return otherQuestions(plan, q).length >= 2 && q.concepts.length >= 1;
      if (k === 'listen_repeat' || k === 'read_aloud') return wordCount(q.text) <= plan.wordOrderMaxWords + 4;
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

function otherQuestions(plan: LessonPlan, q: ResolvedQuestion): string[] {
  return [...new Set((plan.otherQuestions ?? []).filter((t) => t !== q.text))];
}

function distinctVocab(plan: LessonPlan, text: string): string[] {
  const own = new Set(text.toLowerCase().split(/\W+/));
  return [...new Set((plan.vocabulary ?? []).filter((w) => !own.has(w.toLowerCase())))];
}

function build(kind: GeneratedKind, q: ResolvedQuestion, id: string, plan: LessonPlan, rnd: Random): ExerciseInstance {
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
    case 'listen_select': {
      const mc = build('multiple_choice', q, id, plan, rnd) as Extract<ExerciseInstance, { kind: 'multiple_choice' }>;
      return { ...base, kind, audio: q.text, options: mc.options };
    }
    case 'listen_missing': {
      const fb = build('fill_blank', q, id, plan, rnd) as Extract<ExerciseInstance, { kind: 'fill_blank' }>;
      return {
        ...base,
        kind,
        audio: q.text,
        before: fb.before,
        after: fb.after,
        options: fb.options,
        answer: fb.answer,
      };
    }
    case 'pronunciation_pick': {
      const fb = build('fill_blank', q, id, plan, rnd) as Extract<ExerciseInstance, { kind: 'fill_blank' }>;
      return { ...base, kind, audio: fb.answer, options: fb.options };
    }
    case 'listen_write': {
      // La respuesta más corta del concepto: un dictado breve y justo.
      const concept = rnd.pick(q.concepts);
      const target = [...concept.answers].sort((a, b) => a.length - b.length)[0] as string;
      return { ...base, kind, audio: target, target };
    }
    case 'listen_repeat':
    case 'read_aloud':
      return { ...base, kind, target: q.text };
    case 'speak_answer':
      return { ...base, kind, requiredCount: q.requiredCount };
    case 'translate':
    case 'audio_match': {
      const wrong = rnd
        .shuffle(otherQuestions(plan, q))
        .slice(0, Math.min(3, plan.multipleChoiceOptions - 1))
        .map((text, n) => ({ id: `x${n}`, text, conceptId: null }));
      const options = rnd.shuffle([{ id: 'ok', text: q.text, conceptId: 'match' }, ...wrong]);
      if (kind === 'translate') return { ...base, kind, source: q.translation ?? q.text, options };
      const concept = rnd.pick(q.concepts);
      return { ...base, kind, audio: concept.answers[0] as string, options };
    }
  }
}
