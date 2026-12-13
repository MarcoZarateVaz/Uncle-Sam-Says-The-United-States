/** Dominio de vocabulario por habilidad (S25). Puro: recibe estadísticas y fechas locales. */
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

const INTERVAL: Record<VocabState, number> = {
  new: 0,
  learning: 1,
  needs_practice: 1,
  familiar: 3,
  competent: 7,
  mastered: 21,
};

/** Próximo repaso sugerido por estado (intervalos provisionales; el SRS completo llega en F5). */
export function nextReview(state: VocabState, today: string): string {
  return addDays(today, INTERVAL[state]);
}
