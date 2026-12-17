import { questionById } from '../content/index.ts';
import { db, type VocabularyEntry } from '../database/db.ts';
import { countsAsAcademicError } from '../engines/assessment/evaluate.ts';
import type { EvaluationResult } from '../engines/assessment/types.ts';
import { blankCandidates, type ExerciseInstance } from '../engines/learning/exercises.ts';
import { emptySkills, recordSkill, scheduleWord, vocabState, type VocabSkill } from '../engines/learning/vocabulary.ts';
import { alignWords, normalizeWord, type Alignment } from '../engines/speech/align.ts';
import type { Answer } from './questions.ts';

export interface WordResult {
  word: string;
  skill: VocabSkill;
  correct: boolean;
}

const contentWords = (text: string) => [...new Set(blankCandidates(text).map(normalizeWord).filter(Boolean))];

/** Qué palabras practicó un ejercicio y con qué habilidad (S25: dominio separado por habilidad). */
export function wordResults(ex: ExerciseInstance, answer: Answer, result: EvaluationResult): WordResult[] {
  const ok = result.outcome === 'correct';
  if (!ok && !countsAsAcademicError(result.outcome)) return []; // técnico o no evaluable: no cuenta
  switch (ex.kind) {
    case 'fill_blank':
      return [{ word: normalizeWord(ex.answer), skill: 'meaning', correct: ok }];
    case 'listen_missing':
      return [{ word: normalizeWord(ex.answer), skill: 'listening', correct: ok }];
    case 'pronunciation_pick':
      return [{ word: normalizeWord(ex.audio), skill: 'listening', correct: ok }];
    case 'word_order':
      return contentWords(ex.target).map((word) => ({ word, skill: 'writing', correct: ok }));
    case 'listen_write':
      return contentWords(ex.target).flatMap((word) => [
        { word, skill: 'listening' as const, correct: ok },
        { word, skill: 'writing' as const, correct: ok },
      ]);
    case 'listen_repeat':
    case 'read_aloud':
      return answer.kind === 'speech'
        ? speakingResults(alignWords(ex.target, answer.transcript, { final: true, confidence: answer.confidence }))
        : [];
    default:
      return [];
  }
}

/** Resultado oral palabra a palabra; las inciertas no cuentan ni a favor ni en contra (S22). */
export function speakingResults(a: Alignment): WordResult[] {
  const out: WordResult[] = [];
  for (const w of a.words) {
    if (w.index === null) continue;
    const word = normalizeWord(w.expected);
    if (!blankCandidates(w.expected).length) continue;
    if (w.state === 'match') out.push({ word, skill: 'speaking', correct: true });
    else if (w.state === 'different' || w.state === 'partial' || w.state === 'omitted')
      out.push({ word, skill: 'speaking', correct: false });
  }
  return out;
}

function blank(word: string, questionId: string | null, now: number, today: string): VocabularyEntry {
  const q = questionId ? questionById.get(questionId) : undefined;
  return {
    id: word,
    word,
    language: 'en',
    translation: null,
    meaning: null,
    category: q?.category ?? 'general',
    conceptIds: q ? q.concepts.map((c) => c.id) : [],
    examples: questionId ? [questionId] : [],
    audio: 'tts',
    seen: 0,
    correct: 0,
    errors: 0,
    lastPracticedAt: null,
    avgResponseMs: null,
    skills: emptySkills(),
    state: 'new',
    nextReviewOn: today,
    favorite: false,
    difficult: false,
    savedAt: now,
  };
}

/** Registra resultados de palabras. Debe ejecutarse dentro de una transacción que incluya `vocabulary`. */
export async function recordWords(
  results: readonly WordResult[],
  ctx: { questionId: string | null; now: number; today: string; responseMs?: number | null },
): Promise<void> {
  for (const r of results) {
    if (!r.word) continue;
    const prev = (await db.vocabulary.get(r.word)) ?? blank(r.word, ctx.questionId, ctx.now, ctx.today);
    const skills = { ...prev.skills, [r.skill]: recordSkill(prev.skills[r.skill], r.correct) };
    const state = vocabState(skills);
    const seen = prev.seen + 1;
    const sched = scheduleWord(prev.card, r.correct, ctx.now, ctx.today);
    const avg =
      ctx.responseMs == null
        ? prev.avgResponseMs
        : Math.round(((prev.avgResponseMs ?? ctx.responseMs) * prev.seen + ctx.responseMs) / seen);
    await db.vocabulary.put({
      ...prev,
      examples:
        ctx.questionId && !prev.examples.includes(ctx.questionId) ? [...prev.examples, ctx.questionId] : prev.examples,
      seen,
      correct: prev.correct + (r.correct ? 1 : 0),
      errors: prev.errors + (r.correct ? 0 : 1),
      lastPracticedAt: ctx.now,
      avgResponseMs: avg,
      skills,
      state,
      card: sched.card,
      nextReviewOn: sched.nextReviewOn,
    });
  }
}

/** Guardar una palabra desde la práctica de pronunciación (S22-R05). Idempotente. */
/** Guarda una palabra en el diccionario; desde «palabras para practicar» queda marcada como difícil (S25-R03). */
export async function saveWord(
  word: string,
  questionId: string | null,
  now: number,
  today: string,
  opts: { difficult?: boolean } = {},
): Promise<void> {
  const id = normalizeWord(word);
  if (!id) return;
  await db.transaction('rw', db.vocabulary, async () => {
    const e = (await db.vocabulary.get(id)) ?? blank(id, questionId, now, today);
    await db.vocabulary.put({ ...e, difficult: e.difficult || Boolean(opts.difficult) });
  });
}

export async function toggleFlag(id: string, flag: 'favorite' | 'difficult'): Promise<void> {
  await db.transaction('rw', db.vocabulary, async () => {
    const e = await db.vocabulary.get(id);
    if (e) await db.vocabulary.put({ ...e, [flag]: !e[flag] });
  });
}
