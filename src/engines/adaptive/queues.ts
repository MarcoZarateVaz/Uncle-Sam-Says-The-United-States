/**
 * Separa lo que hay que hacer hoy (S27-R03): nuevas, pendientes (vencidas), programadas, refuerzo de errores y
 * mantenimiento. Un repaso nunca contiene contenido que la persona no haya estudiado.
 */
import { retrievability, isDue } from './fsrs.ts';
import { masteryOf } from './mastery.ts';
import type { QuestionRef } from './rotation.ts';
import type { QuestionStats } from './stats.ts';

export interface QueueConfig {
  /** Un repaso de mantenimiento se ofrece si lo dominado cae por debajo de esta recuperabilidad. */
  maintenanceRetention: number;
  maintenanceMastery: number;
  /** Cuántas veces seguidas aciertas para considerar corregido un error. */
  errorClearStreak: number;
  upcomingDays: number;
}

export const queueConfig: QueueConfig = {
  maintenanceRetention: 0.85,
  maintenanceMastery: 80,
  errorClearStreak: 2,
  upcomingDays: 3,
};

export interface Queues {
  new: string[];
  due: string[];
  upcoming: string[];
  errors: string[];
  maintenance: string[];
}

const DAY = 86_400_000;

export function buildQueues(
  pool: readonly QuestionRef[],
  stats: ReadonlyMap<string, QuestionStats>,
  now: number,
  cfg: QueueConfig = queueConfig,
): Queues {
  const q: Queues = { new: [], due: [], upcoming: [], errors: [], maintenance: [] };
  for (const ref of pool) {
    const s = stats.get(ref.id);
    if (!s || s.appearances === 0) {
      q.new.push(ref.id);
      continue;
    }
    const tail = s.recent.slice(-cfg.errorClearStreak);
    const stillWrong = s.recent.length > 0 && tail.some((ok) => !ok);
    if (stillWrong) q.errors.push(ref.id);
    if (isDue(s.card, now)) q.due.push(ref.id);
    else if (s.card.due !== null && s.card.due - now <= cfg.upcomingDays * DAY) q.upcoming.push(ref.id);
    const m = masteryOf(s, now);
    if (
      m !== null &&
      m >= cfg.maintenanceMastery &&
      retrievability(s.card, now) < cfg.maintenanceRetention &&
      !isDue(s.card, now)
    ) {
      q.maintenance.push(ref.id);
    }
  }
  const byDue = (a: string, b: string) => (stats.get(a)?.card.due ?? 0) - (stats.get(b)?.card.due ?? 0);
  q.due.sort(byDue);
  q.upcoming.sort(byDue);
  return q;
}
