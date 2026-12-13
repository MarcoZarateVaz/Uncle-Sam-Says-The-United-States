/** Aritmética de fechas locales YYYY-MM-DD sin depender de la zona del sistema (S31). */
export function addDays(localDate: string, delta: number): string {
  const [y, m, d] = localDate.split('-').map(Number) as [number, number, number];
  const ms = Date.UTC(y, m - 1, d) + delta * 86_400_000;
  return new Date(ms).toISOString().slice(0, 10);
}

export interface StreakSummary {
  current: number;
  record: number;
  studiedToday: boolean;
}

/**
 * Racha recalculada desde los días de estudio (invariante 4 de DATA_MODEL).
 * La racha actual sigue viva si el último día válido es hoy o ayer.
 * Protecciones y días congelados llegan en F2.
 */
export function computeStreak(studyDays: readonly string[], today: string): StreakSummary {
  const days = [...new Set(studyDays)].sort();
  let record = 0;
  let run = 0;
  let prev: string | null = null;
  for (const day of days) {
    run = prev !== null && addDays(prev, 1) === day ? run + 1 : 1;
    record = Math.max(record, run);
    prev = day;
  }
  const set = new Set(days);
  const studiedToday = set.has(today);
  let cursor = studiedToday ? today : addDays(today, -1);
  let current = 0;
  while (set.has(cursor)) {
    current++;
    cursor = addDays(cursor, -1);
  }
  return { current, record, studiedToday };
}
