/**
 * Dominio académico por pregunta o concepto, de 0 a 100 (S28). No usa XP ni monedas (S28-R02).
 * Con menos evidencia que la mínima no hay estimación: se dice, no se inventa.
 */
import { retrievability } from './fsrs.ts';
import type { QuestionStats } from './stats.ts';

export const BANDS = ['none', 'beginner', 'developing', 'competent', 'advanced', 'mastered'] as const;
export type Band = (typeof BANDS)[number];

export interface MasteryConfig {
  minEvidence: number;
  weights: { recent: number; retention: number; recall: number; diversity: number };
  hintPenalty: number;
  /** Cotas inferiores de cada banda: 0–19, 20–39, 40–59, 60–79, 80–94, 95–100. */
  bands: readonly number[];
}

export const masteryConfig: MasteryConfig = {
  minEvidence: 2,
  weights: { recent: 0.45, retention: 0.3, recall: 0.15, diversity: 0.1 },
  hintPenalty: 12,
  bands: [0, 20, 40, 60, 80, 95],
};

export const bandOf = (score: number, cfg: MasteryConfig = masteryConfig): Band => {
  let band: Band = 'none';
  cfg.bands.forEach((lo, i) => {
    if (score >= lo) band = BANDS[i] ?? band;
  });
  return band;
};

/** Aciertos recientes con más peso a lo último. */
function recentAccuracy(recent: readonly boolean[]): number {
  let num = 0;
  let den = 0;
  recent.forEach((ok, i) => {
    const w = 1 + i * 0.5;
    den += w;
    if (ok) num += w;
  });
  return den ? num / den : 0;
}

/** null = evidencia insuficiente. */
export function masteryOf(
  s: QuestionStats | undefined,
  now: number,
  cfg: MasteryConfig = masteryConfig,
): number | null {
  if (!s || s.appearances < cfg.minEvidence) return null;
  const w = cfg.weights;
  const retention = retrievability(s.card, now);
  const recall = s.free.n ? s.free.correct / s.free.n : 0;
  const diversity = Math.min(1, s.kinds.length / 3);
  const hintRate = s.appearances ? Math.min(1, s.hintsUsed / s.appearances) : 0;
  const raw =
    100 *
      (w.recent * recentAccuracy(s.recent) + w.retention * retention + w.recall * recall + w.diversity * diversity) -
    cfg.hintPenalty * hintRate;
  // Dominar exige haber acertado sin opciones al menos una vez: sin recuerdo libre el techo es «avanzado».
  const cap = s.free.n === 0 ? 89 : 100;
  return Math.round(Math.max(0, Math.min(cap, raw)));
}
