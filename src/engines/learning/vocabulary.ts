/** Dominio de vocabulario por habilidad (S25). Puro: recibe estadísticas y fechas locales. */
import { newCard, review, type Card } from '../adaptive/fsrs.ts';
import { addDays } from '../progress/streak.ts';

export type VocabSkill = 'meaning' | 'listening' | 'writing' | 'speaking';
export type VocabState = 'new' | 'learning' | 'needs_practice' | 'familiar' | 'competent' | 'mastered';
export const VOCAB_STATES: readonly VocabState[] = [
  'new',
  'learning',
  'needs_practice',
  'familiar',
  'competent',
  'mastered',
];

export interface SkillStats {
  correct: number;
  errors: number;
  /** Aciertos seguidos más recientes. */
  streak: number;
}

export type SkillMap = Record<VocabSkill, SkillStats>;

export const emptySkills = (): SkillMap => ({
  meaning: { correct: 0, errors: 0, streak: 0 },
  listening: { correct: 0, errors: 0, streak: 0 },
  writing: { correct: 0, errors: 0, streak: 0 },
  speaking: { correct: 0, errors: 0, streak: 0 },
});

export function recordSkill(stats: SkillStats, correct: boolean): SkillStats {
  return correct
    ? { correct: stats.correct + 1, errors: stats.errors, streak: stats.streak + 1 }
    : { correct: stats.correct, errors: stats.errors + 1, streak: 0 };
}

/** Dominio de una habilidad: practicada con al menos 3 aciertos seguidos y 80 % de precisión. */
export function skillMastered(s: SkillStats): boolean {
  const total = s.correct + s.errors;
  return s.streak >= 3 && total > 0 && s.correct / total >= 0.8;
}

/**
 * Estado global de la palabra. Nunca «dominada» por un acierto aislado (S25): exige dos habilidades
 * dominadas y al menos 6 aciertos en total.
 */
export function vocabState(skills: SkillMap): VocabState {
  const all = Object.values(skills);
  const correct = all.reduce((s, k) => s + k.correct, 0);
  const errors = all.reduce((s, k) => s + k.errors, 0);
  const total = correct + errors;
  if (total === 0) return 'new';
  const acc = correct / total;
  const masteredSkills = all.filter(skillMastered).length;
  if (masteredSkills >= 2 && correct >= 6) return 'mastered';
  if (errors >= 2 && acc < 0.6) return 'needs_practice';
  if (masteredSkills >= 1 && acc >= 0.8) return 'competent';
  if (correct >= 3 && acc >= 0.7) return 'familiar';
  return 'learning';
}

const DAY_MS = 86_400_000;

/**
 * Repaso espaciado por palabra con el mismo programador que las preguntas (S27-R01, ADR-029): un acierto es «bien» y un
 * error «fallo». Devuelve la tarjeta y el día local del próximo repaso (los pasos de minutos caen en el mismo día).
 */
export function scheduleWord(
  card: Card | undefined,
  correct: boolean,
  now: number,
  today: string,
): { card: Card; nextReviewOn: string } {
  const next = review(card ?? newCard(), correct ? 3 : 1, now);
  const days = next.due === null ? 0 : Math.max(0, Math.floor((next.due - now) / DAY_MS));
  return { card: next, nextReviewOn: addDays(today, days) };
}
