/**
 * Recordatorios locales (S46). Puro: decide qué recordatorios tocan ahora según los ajustes y el estado de estudio.
 * Una PWA cerrada no puede programar avisos fiables, así que esto se evalúa cuando la app está abierta o se vuelve a abrir
 * (aviso dentro de la app y, si hay permiso, notificación del sistema mientras la app siga activa).
 */
export const REMINDER_TYPES = [
  'daily_study',
  'streak',
  'reviews',
  'missions',
  'new_units',
  'weekly_goal',
  'interview',
  'recommendation',
  'achievements',
  'rewards',
] as const;
export type ReminderType = (typeof REMINDER_TYPES)[number];

export const FREQUENCIES = ['daily', 'weekdays', 'weekly'] as const;
export type Frequency = (typeof FREQUENCIES)[number];

/** Días de estudio por semana que se toman como objetivo semanal (S46). */
export const WEEKLY_GOAL_DAYS = 5;
/** Con cuántos días de antelación avisa la entrevista. */
export const INTERVIEW_LEAD_DAYS = [7, 3, 1, 0] as const;

export interface ReminderSettings {
  enabled: boolean;
  /** «Pausa temporal»: sin avisos hasta esta fecha local, inclusive. */
  pausedUntil: string | null;
  /** Hora local a partir de la cual se muestran, «HH:MM». */
  time: string;
  frequency: Frequency;
  types: Record<ReminderType, boolean>;
  sound: boolean;
  /** Usar la notificación del sistema cuando el navegador lo permita y la app siga activa. */
  system: boolean;
  /** Fecha de la entrevista escrita por la persona (opcional). */
  interviewDate: string | null;
}

export const defaultReminderSettings = (): ReminderSettings => ({
  enabled: false,
  pausedUntil: null,
  time: '19:00',
  frequency: 'daily',
  types: Object.fromEntries(REMINDER_TYPES.map((t) => [t, true])) as Record<ReminderType, boolean>,
  sound: false,
  system: false,
  interviewDate: null,
});

/** Lo que la app sabe hoy. Un campo sin dato no dispara su recordatorio. */
export interface ReminderContext {
  today: string; // YYYY-MM-DD local
  hhmm: string; // «HH:MM» local
  weekday: number; // 0 = lunes … 6 = domingo
  studiedToday: boolean;
  streak: number;
  dueReviews: number;
  errors: number;
  questsDoneToday: number;
  studyDaysThisWeek: number;
  unopenedChests: number;
  newAchievementIds: readonly string[];
  daysToInterview: number | null;
  newUnitId: string | null;
}

export interface Reminder {
  /** Clave estable: una vez mostrada (o descartada) no se repite el mismo día. */
  key: string;
  type: ReminderType;
  params: Record<string, string | number>;
}

export const isValidTime = (s: string): boolean => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);

/** ¿Hay pausa o desactivación en este momento? */
export function silenced(s: ReminderSettings, today: string): boolean {
  return !s.enabled || (s.pausedUntil !== null && today <= s.pausedUntil);
}

function frequencyAllows(f: Frequency, weekday: number): boolean {
  if (f === 'daily') return true;
  if (f === 'weekdays') return weekday <= 4;
  return weekday === 0; // semanal: los lunes
}

/** Recordatorios que corresponde mostrar ahora, sin los ya mostrados. */
export function dueReminders(s: ReminderSettings, c: ReminderContext, shown: ReadonlySet<string>): Reminder[] {
  if (silenced(s, c.today) || !isValidTime(s.time) || c.hhmm < s.time) return [];
  if (!frequencyAllows(s.frequency, c.weekday)) return [];
  const out: Reminder[] = [];
  const add = (type: ReminderType, suffix: string, params: Record<string, string | number> = {}) => {
    if (!s.types[type]) return;
    const key = `${type}:${suffix}`;
    if (!shown.has(key)) out.push({ key, type, params });
  };
  if (!c.studiedToday) add('daily_study', c.today);
  if (!c.studiedToday && c.streak > 0) add('streak', c.today, { days: c.streak });
  if (c.dueReviews > 0) add('reviews', c.today, { count: c.dueReviews });
  if (c.questsDoneToday === 0) add('missions', c.today);
  if (c.newUnitId) add('new_units', c.newUnitId);
  // Objetivo semanal: del viernes al domingo, si aún faltan días de estudio.
  if (c.weekday >= 4 && c.studyDaysThisWeek < WEEKLY_GOAL_DAYS)
    add('weekly_goal', c.today, { done: c.studyDaysThisWeek, goal: WEEKLY_GOAL_DAYS });
  if (c.daysToInterview !== null && (INTERVIEW_LEAD_DAYS as readonly number[]).includes(c.daysToInterview))
    add('interview', `${c.today}:${c.daysToInterview}`, { days: c.daysToInterview });
  if (c.errors >= 3) add('recommendation', c.today, { count: c.errors });
  for (const id of c.newAchievementIds) add('achievements', id);
  if (c.unopenedChests > 0) add('rewards', c.today, { count: c.unopenedChests });
  return out;
}
