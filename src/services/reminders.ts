import { db } from '../database/db.ts';
import { isDue } from '../engines/adaptive/fsrs.ts';
import { queueConfig } from '../engines/adaptive/queues.ts';
import { localDate } from '../engines/clock.ts';
import type { Clock } from '../engines/clock.ts';
import { addDays, computeStreak, daysBetween } from '../engines/progress/streak.ts';
import {
  defaultReminderSettings,
  dueReminders,
  isValidTime,
  REMINDER_TYPES,
  type Reminder,
  type ReminderContext,
  type ReminderSettings,
} from '../engines/notifications/reminders.ts';
import { systemClock } from './clock.ts';

const SETTINGS_KEY = 'reminders';
const SHOWN_KEY = 'remindersShown';
const SHOWN_LIMIT = 300;

/** Ajustes guardados, completados con los valores por defecto y saneados. */
export async function loadReminderSettings(): Promise<ReminderSettings> {
  const base = defaultReminderSettings();
  const saved = (await db.settings.get(SETTINGS_KEY))?.value as Partial<ReminderSettings> | undefined;
  if (!saved || typeof saved !== 'object') return base;
  const types = { ...base.types };
  for (const t of REMINDER_TYPES) if (typeof saved.types?.[t] === 'boolean') types[t] = saved.types[t];
  return {
    enabled: saved.enabled === true,
    pausedUntil: typeof saved.pausedUntil === 'string' ? saved.pausedUntil : null,
    time: typeof saved.time === 'string' && isValidTime(saved.time) ? saved.time : base.time,
    frequency: saved.frequency === 'weekdays' || saved.frequency === 'weekly' ? saved.frequency : 'daily',
    types,
    sound: saved.sound === true,
    system: saved.system === true,
    interviewDate:
      typeof saved.interviewDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(saved.interviewDate)
        ? saved.interviewDate
        : null,
  };
}

/** Leer, combinar y guardar en una sola transacción: dos cambios seguidos (p. ej. activar y fijar la hora) no se pisan. */
export async function saveReminderSettings(patch: Partial<ReminderSettings>): Promise<ReminderSettings> {
  return db.transaction('rw', db.settings, async () => {
    const next = { ...(await loadReminderSettings()), ...patch };
    await db.settings.put({ key: SETTINGS_KEY, value: next });
    return next;
  });
}

async function shownKeys(): Promise<Set<string>> {
  return new Set(((await db.settings.get(SHOWN_KEY))?.value as string[] | undefined) ?? []);
}

/** Marca un recordatorio como mostrado o descartado: no vuelve a aparecer. */
export async function markShown(keys: readonly string[]): Promise<void> {
  const all = [...(await shownKeys()), ...keys].slice(-SHOWN_LIMIT);
  await db.settings.put({ key: SHOWN_KEY, value: [...new Set(all)] });
}

/** Lo que la app sabe ahora mismo, sin tocar nada. */
export async function buildContext(clock: Clock = systemClock): Promise<ReminderContext> {
  const now = clock.now();
  const tz = clock.timeZone();
  const today = localDate(now, tz);
  const [y, m, d] = today.split('-').map(Number) as [number, number, number];
  const weekday = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
  const hhmm = new Intl.DateTimeFormat('en-GB', {
    timeZone: tz,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(now);
  const [days, protections, stats, quests, chests, achievements, settings] = await Promise.all([
    db.studyDays.toArray(),
    db.streakProtections.toArray(),
    db.questionStats.toArray(),
    db.userQuests.where('periodKey').equals(today).toArray(),
    db.chests.filter((c) => c.openedAt === null).count(),
    db.userAchievements.filter((a) => now - a.earnedAt < 86_400_000).toArray(),
    loadReminderSettings(),
  ]);
  const studyDates = days.filter((x) => x.lessonsCompleted > 0 || x.exercisesAnswered > 0).map((x) => x.localDate);
  const streak = computeStreak(
    studyDates,
    today,
    protections.map((p) => p.localDate),
  );
  const weekStart = addDays(today, -weekday);
  return {
    today,
    hhmm,
    weekday,
    studiedToday: streak.studiedToday,
    streak: streak.current,
    dueReviews: stats.filter((s) => s.appearances > 0 && isDue(s.card, now)).length,
    errors: stats.filter((s) => s.recent.slice(-queueConfig.errorClearStreak).some((ok) => !ok)).length,
    questsDoneToday: quests.length,
    studyDaysThisWeek: studyDates.filter((x) => x >= weekStart && x <= today).length,
    unopenedChests: chests,
    newAchievementIds: achievements.map((a) => a.id),
    daysToInterview: settings.interviewDate ? daysBetween(today, settings.interviewDate) : null,
    newUnitId: null, // sin dato fiable en esta versión: no se avisa de unidades nuevas
  };
}

/** Recordatorios que tocan ahora (ya filtrados por ajustes, hora, pausa, frecuencia y lo ya mostrado). */
export async function pendingReminders(clock: Clock = systemClock): Promise<Reminder[]> {
  const settings = await loadReminderSettings();
  if (!settings.enabled) return [];
  return dueReminders(settings, await buildContext(clock), await shownKeys());
}

export type PermissionState = 'unsupported' | 'default' | 'granted' | 'denied';

export function notificationPermission(): PermissionState {
  return typeof Notification === 'undefined' ? 'unsupported' : Notification.permission;
}

/** Pide el permiso del navegador. Solo debe llamarse desde un gesto de la persona, tras explicar la finalidad (S46-R02). */
export async function requestNotificationPermission(): Promise<PermissionState> {
  if (typeof Notification === 'undefined') return 'unsupported';
  return Notification.requestPermission();
}

/** Muestra una notificación del sistema por medio del service worker (la única vía válida en móviles). */
export async function showSystemNotification(
  title: string,
  body: string,
  key: string,
  silent: boolean,
): Promise<boolean> {
  if (notificationPermission() !== 'granted' || !('serviceWorker' in navigator)) return false;
  try {
    const reg = await navigator.serviceWorker.ready;
    await reg.showNotification(title, {
      body,
      tag: key,
      silent,
      icon: `${import.meta.env.BASE_URL}icons/icon-192.png`,
      data: { url: 'learn' },
    });
    return true;
  } catch {
    return false;
  }
}
