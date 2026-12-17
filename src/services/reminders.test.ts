import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../database/db.ts';
import type { Clock } from '../engines/clock.ts';
import { deleteAllData } from './backup.ts';
import { buildContext, loadReminderSettings, markShown, pendingReminders, saveReminderSettings } from './reminders.ts';

// 17 dic 2026, 20:30 en Los Ángeles (jueves) = 18 dic 04:30 UTC.
const clock: Clock = { now: () => Date.UTC(2026, 11, 18, 4, 30), timeZone: () => 'America/Los_Angeles' };

beforeEach(async () => {
  await deleteAllData();
});

describe('servicio de recordatorios (S46)', () => {
  it('sin ajustes guardados está todo apagado y no hay recordatorios', async () => {
    const s = await loadReminderSettings();
    expect(s.enabled).toBe(false);
    expect(await pendingReminders(clock)).toEqual([]);
  });

  it('sanea ajustes corruptos', async () => {
    await db.settings.put({
      key: 'reminders',
      value: { enabled: true, time: '99:99', frequency: 'x', types: { streak: 'no' }, interviewDate: 'mañana' },
    });
    const s = await loadReminderSettings();
    expect(s).toMatchObject({ enabled: true, time: '19:00', frequency: 'daily', interviewDate: null });
    expect(s.types.streak).toBe(true);
  });

  it('el contexto usa el día y la hora locales y cuenta el estudio real', async () => {
    await db.studyDays.bulkPut([
      { localDate: '2026-12-16', lessonsCompleted: 1, exercisesAnswered: 5 },
      { localDate: '2026-12-15', lessonsCompleted: 1, exercisesAnswered: 5 },
    ]);
    const c = await buildContext(clock);
    expect(c).toMatchObject({
      today: '2026-12-17',
      hhmm: '20:30',
      weekday: 3,
      studiedToday: false,
      streak: 2,
      studyDaysThisWeek: 2,
    });
  });

  it('con los recordatorios activos avisa una vez y no repite lo marcado como mostrado', async () => {
    await db.studyDays.put({ localDate: '2026-12-16', lessonsCompleted: 1, exercisesAnswered: 5 });
    await saveReminderSettings({ enabled: true, time: '19:00' });
    const first = await pendingReminders(clock);
    expect(first.map((r) => r.type)).toEqual(expect.arrayContaining(['daily_study', 'streak', 'missions']));
    await markShown(first.map((r) => r.key));
    expect(await pendingReminders(clock)).toEqual([]);
    // La pausa silencia todo.
    await saveReminderSettings({ pausedUntil: '2026-12-17' });
    expect(await pendingReminders(clock)).toEqual([]);
  });

  it('avisa de la entrevista a 3 días y de recompensas sin abrir', async () => {
    await saveReminderSettings({
      enabled: true,
      interviewDate: '2026-12-20',
      types: { ...(await loadReminderSettings()).types, daily_study: false, missions: false },
    });
    await db.chests.add({
      id: 'c1',
      idempotencyKey: 'k1',
      rarity: 'common',
      reason: 'test',
      grantedAt: 1,
      openedAt: null,
      sourceRef: 's',
    });
    const types = (await pendingReminders(clock)).map((r) => r.type);
    expect(types).toEqual(expect.arrayContaining(['interview', 'rewards']));
  });

  it('dos cambios simultáneos no se pisan', async () => {
    await Promise.all([saveReminderSettings({ enabled: true }), saveReminderSettings({ time: '08:15' })]);
    expect(await loadReminderSettings()).toMatchObject({ enabled: true, time: '08:15' });
  });
});
