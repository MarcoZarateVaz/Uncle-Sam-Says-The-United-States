import type { GamificationConfig, QuestDef, QuestMetric } from './types.ts';
import { createRandom } from '../random.ts';
import { addDays } from '../progress/streak.ts';

export type QuestPeriod = QuestDef['period'];

/** Clave del periodo en el día local (S35, V03): diario = fecha; semanal = lunes de la semana. */
export function periodKey(period: QuestPeriod, localDate: string): string {
  if (period === 'daily') return localDate;
  const [y, m, d] = localDate.split('-').map(Number) as [number, number, number];
  const weekday = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
  return addDays(localDate, -weekday);
}

/** Primer y último día local del periodo. Vence al terminar el último día local. */
export function periodRange(period: QuestPeriod, key: string): { start: string; end: string } {
  return { start: key, end: period === 'daily' ? key : addDays(key, 6) };
}

export interface DeviceCapabilities {
  microphone: boolean;
  speech: boolean;
}

/** Misiones del periodo: deterministas por clave, sin misiones que exijan lo que el equipo no tiene. */
export function selectQuests(
  period: QuestPeriod,
  key: string,
  cfg: GamificationConfig,
  caps: DeviceCapabilities = { microphone: false, speech: false },
): QuestDef[] {
  const eligible = cfg.quests.catalog.filter((q) => q.period === period && q.requires.every((r) => caps[r]));
  const count = period === 'daily' ? cfg.quests.dailyCount : cfg.quests.weeklyCount;
  // Evita dos misiones de la misma métrica en un periodo.
  const picked: QuestDef[] = [];
  for (const q of createRandom(`${period}:${key}`).shuffle(eligible)) {
    if (picked.length >= count) break;
    if (!picked.some((p) => p.metric === q.metric)) picked.push(q);
  }
  return picked;
}

export type PeriodMetrics = Record<QuestMetric, number>;

export function questProgress(def: QuestDef, metrics: PeriodMetrics): { value: number; done: boolean } {
  const value = Math.min(def.target, metrics[def.metric] ?? 0);
  return { value, done: value >= def.target };
}
