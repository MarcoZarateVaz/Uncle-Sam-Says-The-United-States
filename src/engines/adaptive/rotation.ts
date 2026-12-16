/**
 * Rotación inteligente de preguntas (S41). Prioridad: 1) nunca vistas, 2) las que llevan más tiempo sin
 * aparecer, 3) bajo dominio, 4) falladas, 5) categorías poco practicadas. Reproducible con semilla.
 */
import { createRandom } from '../random.ts';
import { masteryOf } from './mastery.ts';
import type { QuestionStats } from './stats.ts';

export interface QuestionRef {
  id: string;
  category: string;
  difficulty: number;
}

export interface RotationConfig {
  /** Pesos de los cinco criterios; el primero domina a propósito (nunca vistas antes que nada). */
  weights: { neverSeen: number; stale: number; lowMastery: number; recentError: number; thinCategory: number };
  /** Días sin aparecer a partir de los cuales la antigüedad ya cuenta al máximo. */
  staleDays: number;
  /** Con equilibrio, ninguna categoría pasa de este factor sobre su reparto equitativo. */
  balanceFactor: number;
}

export const rotationConfig: RotationConfig = {
  weights: { neverSeen: 100, stale: 40, lowMastery: 30, recentError: 20, thinCategory: 10 },
  staleDays: 14,
  balanceFactor: 1.5,
};

const DAY = 86_400_000;

export interface PickOptions {
  count: number;
  seed: string;
  now: number;
  /** Ya preguntadas en esta sesión: no se repiten salvo actividad específica. */
  exclude?: ReadonlySet<string>;
  balance?: boolean;
  cfg?: RotationConfig;
}

export function scoreQuestion(
  q: QuestionRef,
  s: QuestionStats | undefined,
  categoryShare: ReadonlyMap<string, number>,
  now: number,
  cfg: RotationConfig = rotationConfig,
): number {
  const w = cfg.weights;
  if (!s || s.appearances === 0) return w.neverSeen + (categoryShare.get(q.category) ?? 0) * w.thinCategory;
  const stale = Math.min(1, (now - s.lastSeenAt) / (cfg.staleDays * DAY));
  const mastery = masteryOf(s, now);
  const low = mastery === null ? 0.5 : 1 - mastery / 100;
  const lastWrong = s.recent.length > 0 && s.recent[s.recent.length - 1] === false ? 1 : 0;
  return (
    w.stale * stale +
    w.lowMastery * low +
    w.recentError * lastWrong +
    w.thinCategory * (categoryShare.get(q.category) ?? 0)
  );
}

/** Cuánto de poco practicada está cada categoría: 1 = nada, 0 = la más practicada. */
export function thinness(pool: readonly QuestionRef[], stats: ReadonlyMap<string, QuestionStats>): Map<string, number> {
  const seen = new Map<string, number>();
  const total = new Map<string, number>();
  for (const q of pool) {
    total.set(q.category, (total.get(q.category) ?? 0) + 1);
    if ((stats.get(q.id)?.appearances ?? 0) > 0) seen.set(q.category, (seen.get(q.category) ?? 0) + 1);
  }
  const out = new Map<string, number>();
  for (const [c, n] of total) out.set(c, 1 - (seen.get(c) ?? 0) / n);
  return out;
}

export function pickQuestions(
  pool: readonly QuestionRef[],
  stats: ReadonlyMap<string, QuestionStats>,
  o: PickOptions,
): QuestionRef[] {
  const cfg = o.cfg ?? rotationConfig;
  const rnd = createRandom(o.seed);
  const share = thinness(pool, stats);
  const ranked = pool
    .filter((q) => !o.exclude?.has(q.id))
    // El ruido mínimo desempata de forma reproducible sin favorecer el orden del banco.
    .map((q) => ({ q, score: scoreQuestion(q, stats.get(q.id), share, o.now, cfg) + rnd.next() * 0.5 }))
    .sort((a, b) => b.score - a.score);
  if (!o.balance) return ranked.slice(0, o.count).map((r) => r.q);
  const cats = new Set(pool.map((q) => q.category)).size || 1;
  const cap = Math.max(1, Math.ceil((o.count / cats) * cfg.balanceFactor));
  const used = new Map<string, number>();
  const picked: QuestionRef[] = [];
  for (const r of ranked) {
    if (picked.length >= o.count) break;
    if ((used.get(r.q.category) ?? 0) >= cap) continue;
    used.set(r.q.category, (used.get(r.q.category) ?? 0) + 1);
    picked.push(r.q);
  }
  // Si el tope dejó huecos (pocas categorías), se completa por prioridad.
  for (const r of ranked) {
    if (picked.length >= o.count) break;
    if (!picked.includes(r.q)) picked.push(r.q);
  }
  return picked;
}
