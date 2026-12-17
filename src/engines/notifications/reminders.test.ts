import { describe, expect, it } from 'vitest';
import {
  defaultReminderSettings,
  dueReminders,
  isValidTime,
  REMINDER_TYPES,
  silenced,
  type ReminderContext,
  type ReminderSettings,
} from './reminders.ts';

const on = (patch: Partial<ReminderSettings> = {}): ReminderSettings => ({
  ...defaultReminderSettings(),
  enabled: true,
  ...patch,
});
const ctx = (patch: Partial<ReminderContext> = {}): ReminderContext => ({
  today: '2026-12-17',
  hhmm: '20:00',
  weekday: 3, // jueves
  studiedToday: false,
  streak: 0,
  dueReviews: 0,
  errors: 0,
  questsDoneToday: 1,
  studyDaysThisWeek: 5,
  unopenedChests: 0,
  newAchievementIds: [],
  daysToInterview: null,
  newUnitId: null,
  ...patch,
});
const types = (s: ReminderSettings, c: ReminderContext, shown: string[] = []) =>
  dueReminders(s, c, new Set(shown)).map((r) => r.type);

describe('recordatorios (S46)', () => {
  it('hay 10 tipos y por defecto está todo apagado hasta que la persona lo active', () => {
    expect(REMINDER_TYPES).toHaveLength(10);
    expect(defaultReminderSettings().enabled).toBe(false);
    expect(types(defaultReminderSettings(), ctx())).toEqual([]);
  });

  it('respeta la hora, la pausa temporal y la desactivación', () => {
    expect(types(on(), ctx({ hhmm: '18:59' }))).toEqual([]);
    expect(types(on(), ctx({ hhmm: '19:00' }))).toEqual(['daily_study']);
    expect(types(on({ pausedUntil: '2026-12-17' }), ctx())).toEqual([]);
    expect(types(on({ pausedUntil: '2026-12-16' }), ctx())).toEqual(['daily_study']);
    expect(silenced(on({ enabled: false }), '2026-12-17')).toBe(true);
    expect(types(on({ time: '25:00' }), ctx())).toEqual([]);
    expect(isValidTime('07:05')).toBe(true);
    expect(isValidTime('7:5')).toBe(false);
  });

  it('cada tipo se dispara con su dato y se puede apagar por separado', () => {
    const c = ctx({
      streak: 4,
      dueReviews: 3,
      errors: 5,
      questsDoneToday: 0,
      studyDaysThisWeek: 2,
      weekday: 4,
      unopenedChests: 1,
      newAchievementIds: ['a1'],
      daysToInterview: 3,
      newUnitId: 'u2',
    });
    expect(new Set(types(on(), c))).toEqual(new Set(REMINDER_TYPES));
    const off = on({ types: { ...defaultReminderSettings().types, streak: false, rewards: false } });
    expect(types(off, c)).not.toContain('streak');
    expect(types(off, c)).not.toContain('rewards');
  });

  it('si ya estudió hoy no recuerda estudiar ni la racha', () => {
    expect(types(on(), ctx({ studiedToday: true, streak: 9 }))).toEqual([]);
  });

  it('no repite lo ya mostrado y avisa de la entrevista solo a 7, 3, 1 y 0 días', () => {
    expect(types(on(), ctx(), ['daily_study:2026-12-17'])).toEqual([]);
    expect(types(on(), ctx({ daysToInterview: 5 }))).not.toContain('interview');
    expect(types(on(), ctx({ daysToInterview: 1 }))).toContain('interview');
    expect(types(on(), ctx({ daysToInterview: 0 }), ['interview:2026-12-17:0'])).not.toContain('interview');
  });

  it('la frecuencia limita los días: entre semana y semanal (lunes)', () => {
    expect(types(on({ frequency: 'weekdays' }), ctx({ weekday: 5 }))).toEqual([]);
    expect(types(on({ frequency: 'weekdays' }), ctx({ weekday: 1 }))).toEqual(['daily_study']);
    expect(types(on({ frequency: 'weekly' }), ctx({ weekday: 2 }))).toEqual([]);
    expect(types(on({ frequency: 'weekly' }), ctx({ weekday: 0 }))).toEqual(['daily_study']);
  });

  it('el objetivo semanal solo avisa de viernes a domingo y si faltan días', () => {
    expect(types(on(), ctx({ weekday: 3, studyDaysThisWeek: 1, studiedToday: true }))).not.toContain('weekly_goal');
    expect(types(on(), ctx({ weekday: 4, studyDaysThisWeek: 1, studiedToday: true }))).toContain('weekly_goal');
    expect(types(on(), ctx({ weekday: 6, studyDaysThisWeek: 5, studiedToday: true }))).not.toContain('weekly_goal');
  });
});
