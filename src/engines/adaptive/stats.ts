/**
 * Registro por pregunta (S41-R01): apariciones, aciertos, errores, última aparición, categoría, dificultad,
 * habilidades, pistas y la tarjeta de repetición espaciada. Independiente del XP (S28-R02).
 */
import { newCard, review, type Card, type FsrsConfig, type Rating, fsrsConfig } from './fsrs.ts';
import { FREE_RECALL, evidenceOf, skillsOf, type Skill } from './skills.ts';
import type { Outcome } from '../assessment/types.ts';

export interface SkillTally {
  n: number;
  correct: number;
  last: number;
}

export interface QuestionStats {
  questionId: string;
  category: string;
  difficulty: number;
  appearances: number;
  correct: number;
  errors: number;
  firstSeenAt: number;
  lastSeenAt: number;
  hintsUsed: number;
  /** Últimos resultados evaluables, del más antiguo al más reciente. true = acierto. */
  recent: boolean[];
  /** Formatos distintos con los que se respondió (diversidad). */
  kinds: string[];
  free: SkillTally;
  bySkill: Partial<Record<Skill, SkillTally>>;
  card: Card;
}

export const RECENT_LIMIT = 8;

export function newStats(questionId: string, category: string, difficulty: number, now: number): QuestionStats {
  return {
    questionId,
    category,
    difficulty,
    appearances: 0,
    correct: 0,
    errors: 0,
    firstSeenAt: now,
    lastSeenAt: now,
    hintsUsed: 0,
    recent: [],
    kinds: [],
    free: { n: 0, correct: 0, last: 0 },
    bySkill: {},
    card: newCard(),
  };
}

export interface Answered {
  kind: string;
  outcome: Outcome;
  hints?: number;
  now: number;
}

/** Valoración FSRS de un resultado: fallo = 1; con pistas = difícil; recuerdo libre sin pistas = fácil; resto = bien. */
export function ratingOf(a: Pick<Answered, 'kind' | 'outcome' | 'hints'>): Rating | null {
  const ev = evidenceOf(a.outcome);
  if (ev === 'none') return null;
  if (ev === 'error') return 1;
  if ((a.hints ?? 0) > 0) return 2;
  return FREE_RECALL.has(a.kind) ? 4 : 3;
}

/**
 * Anota una respuesta. Los errores técnicos o no evaluables no cambian nada, ni a favor ni en contra
 * (S26-R01). Una respuesta incorrecta reprograma el repaso (S27-R02).
 */
export function recordAnswer(prev: QuestionStats, a: Answered, cfg: FsrsConfig = fsrsConfig): QuestionStats {
  const rating = ratingOf(a);
  if (rating === null) return prev;
  const ok = rating !== 1;
  const bySkill = { ...prev.bySkill };
  for (const s of skillsOf(a.kind)) {
    const t = bySkill[s] ?? { n: 0, correct: 0, last: 0 };
    bySkill[s] = { n: t.n + 1, correct: t.correct + (ok ? 1 : 0), last: a.now };
  }
  const free = FREE_RECALL.has(a.kind)
    ? { n: prev.free.n + 1, correct: prev.free.correct + (ok ? 1 : 0), last: a.now }
    : prev.free;
  return {
    ...prev,
    appearances: prev.appearances + 1,
    correct: prev.correct + (ok ? 1 : 0),
    errors: prev.errors + (ok ? 0 : 1),
    lastSeenAt: a.now,
    hintsUsed: prev.hintsUsed + (a.hints ?? 0),
    recent: [...prev.recent, ok].slice(-RECENT_LIMIT),
    kinds: prev.kinds.includes(a.kind) ? prev.kinds : [...prev.kinds, a.kind],
    free,
    bySkill,
    card: review(prev.card, rating, a.now, cfg),
  };
}
