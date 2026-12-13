/** Aritmética de fechas locales YYYY-MM-DD sin depender de la zona del sistema (S31). */
export function addDays(localDate: string, delta: number): string {
  const [y, m, d] = localDate.split('-').map(Number) as [number, number, number];
  const ms = Date.UTC(y, m - 1, d) + delta * 86_400_000;
  return new Date(ms).toISOString().slice(0, 10);
}

/** Días entre dos fechas locales (b − a). */
export function daysBetween(a: string, b: string): number {
  const toMs = (s: string) => {
    const [y, m, d] = s.split('-').map(Number) as [number, number, number];
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((toMs(b) - toMs(a)) / 86_400_000);
}

export interface StreakSummary {
  current: number;
  record: number;
  studiedToday: boolean;
}

/**
 * Racha recalculada desde los días de estudio (invariante 4 de DATA_MODEL).
 * La racha actual sigue viva si el último día válido es hoy o ayer.
 * Un día protegido (S31) mantiene la racha viva sin sumar un día de estudio.
 */
export function computeStreak(
  studyDays: readonly string[],
  today: string,
  protectedDays: readonly string[] = [],
): StreakSummary {
  const studied = new Set(studyDays);
  const shielded = new Set(protectedDays.filter((d) => !studied.has(d)));
  const all = [...new Set([...studied, ...shielded])].sort();
  let record = 0;
  let run = 0;
  let prev: string | null = null;
  for (const day of all) {
    if (prev === null || addDays(prev, 1) !== day) run = 0;
    if (studied.has(day)) run++;
    record = Math.max(record, run);
    prev = day;
  }
  const studiedToday = studied.has(today);
  let cursor = studiedToday ? today : addDays(today, -1);
  let current = 0;
  while (studied.has(cursor) || shielded.has(cursor)) {
    if (studied.has(cursor)) current++;
    cursor = addDays(cursor, -1);
  }
  return { current, record, studiedToday };
}

/** Primer día de la racha actual (para claves de hitos que se reinician con cada racha nueva). */
export function streakStart(
  studyDays: readonly string[],
  today: string,
  protectedDays: readonly string[] = [],
): string | null {
  const active = new Set([...studyDays, ...protectedDays]);
  let cursor = studyDays.includes(today) ? today : addDays(today, -1);
  if (!active.has(cursor)) return null;
  while (active.has(addDays(cursor, -1))) cursor = addDays(cursor, -1);
  // El inicio es el primer día estudiado de la cadena.
  while (!studyDays.includes(cursor) && cursor < today) cursor = addDays(cursor, 1);
  return cursor;
}

/**
 * Qué días sin actividad cubrir con protectores (V04). Solo protege si alcanza para
 * todo el hueco entre el último día activo y ayer; si no, la racha termina sin gastar nada.
 */
export function planProtections(
  studyDays: readonly string[],
  protectedDays: readonly string[],
  today: string,
  stock: number,
): string[] {
  const active = [...new Set([...studyDays, ...protectedDays])].sort();
  const last = active.filter((d) => d < today).at(-1);
  if (!last || !studyDays.length) return [];
  const yesterday = addDays(today, -1);
  const gap = daysBetween(last, yesterday);
  if (gap <= 0 || gap > stock) return [];
  if (computeStreak(studyDays, last, protectedDays).current === 0) return [];
  return Array.from({ length: gap }, (_, i) => addDays(last, i + 1));
}

export type DayState = 'today' | 'studied' | 'protected' | 'missed' | 'future' | 'none';

export interface CalendarDay {
  date: string;
  inMonth: boolean;
  state: DayState;
  studiedToday?: boolean;
}

/** Cuadrícula de un mes (semanas de lunes a domingo) con el estado de cada día (DESIGN_SYSTEM §5.6). */
export function monthGrid(
  month: string,
  today: string,
  studyDays: readonly string[],
  protectedDays: readonly string[],
): CalendarDay[] {
  const first = `${month}-01`;
  const [y, m] = month.split('-').map(Number) as [number, number];
  const weekday = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const start = addDays(first, -weekday);
  const studied = new Set(studyDays);
  const shielded = new Set(protectedDays);
  const firstActive = [...studyDays].sort()[0] ?? today;
  const out: CalendarDay[] = [];
  for (let i = 0; i < 42; i++) {
    const date = addDays(start, i);
    if (i >= 35 && !date.startsWith(month)) break;
    let state: DayState;
    if (date > today) state = 'future';
    else if (date === today) state = 'today';
    else if (studied.has(date)) state = 'studied';
    else if (shielded.has(date)) state = 'protected';
    else if (date >= firstActive) state = 'missed';
    else state = 'none';
    out.push({
      date,
      inMonth: date.startsWith(month),
      state,
      ...(date === today ? { studiedToday: studied.has(date) } : {}),
    });
  }
  return out;
}

export function nextMilestone(current: number, milestones: readonly number[]): number | null {
  return milestones.find((m) => m > current) ?? null;
}
