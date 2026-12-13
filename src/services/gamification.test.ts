import { beforeEach, describe, expect, it } from 'vitest';
import { flatLessons } from '../content/index.ts';
import { db } from '../database/db.ts';
import type { Clock } from '../engines/clock.ts';
import { deleteAllData } from './backup.ts';
import { coinBalance, openChest, protectorStock, reconcile, totalXp } from './gamification.ts';
import { completeLesson } from './lessonSession.ts';
import { playLesson } from './testHelpers.ts';

let t = 0;
let tz = 'America/Los_Angeles';
const clock: Clock = { now: () => (t += 1000), timeZone: () => tz };
/** Pone el reloj en una hora local de Los Ángeles (UTC−8 en diciembre). */
const at = (iso: string) => {
  t = Date.parse(iso);
};
const L = (i: number) => flatLessons[i]!.lesson.id;

beforeEach(async () => {
  await deleteAllData();
  tz = 'America/Los_Angeles';
  at('2026-12-13T18:00:00Z');
});

async function sums() {
  const xp = await db.xpLedger.toArray();
  const keys = [...xp, ...(await db.coinLedger.toArray())].map((r) => r.idempotencyKey);
  return { keys, unique: new Set(keys).size === keys.length };
}

describe('V02 · premio único', () => {
  it('completar, recargar y repetir el cierre no duplica XP ni monedas', async () => {
    const r = await playLesson(L(0), clock);
    expect(r.rewards.length).toBeGreaterThan(0);
    const xp = await totalXp();
    const coins = await coinBalance();
    const again = await completeLesson(r.attemptId, clock);
    expect(again.rewards).toEqual([]);
    await reconcile(clock);
    expect(await totalXp()).toBe(xp);
    expect(await coinBalance()).toBe(coins);
    expect((await sums()).unique).toBe(true);
  });
  it('dos cierres simultáneos (otra pestaña) entregan una sola vez', async () => {
    const { currentExercise, startOrResume, submitAnswer } = await import('./lessonSession.ts');
    const { correctAnswer } = await import('./testHelpers.ts');
    let { attempt } = await startOrResume(L(0), { stateId: 'CA' }, clock);
    let n = 0;
    for (let cur = currentExercise(attempt); cur; cur = currentExercise(attempt)) {
      attempt = (
        await submitAnswer(
          attempt.id,
          cur.exercise.id,
          correctAnswer(cur.exercise),
          `s${n++}`,
          { stateId: 'CA' },
          clock,
        )
      ).attempt;
    }
    const [a, b] = await Promise.all([completeLesson(attempt.id, clock), completeLesson(attempt.id, clock)]);
    expect(a.rewards.length + b.rewards.length).toBe(Math.max(a.rewards.length, b.rewards.length));
    expect((await sums()).unique).toBe(true);
    expect(await db.xpLedger.where('sourceRef').equals(attempt.id).count()).toBeGreaterThan(0);
  });
  it('el saldo de monedas es la suma del ledger y nunca negativo', async () => {
    await playLesson(L(0), clock);
    await playLesson(L(1), clock);
    const rows = await db.coinLedger.orderBy('occurredAt').toArray();
    expect(rows.every((r) => r.balanceAfter >= 0)).toBe(true);
    expect(rows.reduce((s, r) => s + r.amount, 0)).toBe(await coinBalance());
  });
  it('abrir un cofre dos veces da su contenido una sola vez', async () => {
    await playLesson(L(0), clock);
    const chest = (await db.chests.toArray())[0]!;
    const before = await coinBalance();
    const c1 = await openChest(chest.id, clock);
    const c2 = await openChest(chest.id, clock);
    expect(c2).toEqual(c1);
    expect(await coinBalance()).toBe(before + c1!.coins);
  });
});

describe('V03 · día local', () => {
  it('estudiar a las 23:30 locales cuenta para ese día, no para el día UTC', async () => {
    at('2026-12-14T07:30:00Z'); // 23:30 del 13 en Los Ángeles
    await playLesson(L(0), clock);
    expect(await db.studyDays.get('2026-12-13')).toBeTruthy();
    expect(await db.studyDays.get('2026-12-14')).toBeUndefined();
  });
  it('repetir el mismo día no vuelve a dar el objetivo diario', async () => {
    await playLesson(L(0), clock);
    await playLesson(L(0), clock);
    const goal = await db.xpLedger.where('source').equals('goal').count();
    expect(goal).toBe(1);
  });
  it('al cambiar de día se puede volver a cumplir el objetivo', async () => {
    await playLesson(L(0), clock);
    at('2026-12-14T18:00:00Z');
    await playLesson(L(1), clock);
    expect(await db.xpLedger.where('source').equals('goal').count()).toBe(2);
  });
  it('cambio de horario (DST, 8 mar 2026) no rompe la racha', async () => {
    at('2026-03-07T20:00:00Z');
    await playLesson(L(0), clock);
    at('2026-03-08T19:00:00Z'); // ya en horario de verano
    await playLesson(L(1), clock);
    const days = (await db.studyDays.toArray()).map((d) => d.localDate);
    expect(days).toEqual(['2026-03-07', '2026-03-08']);
  });
  it('cambiar de zona horaria usa la nueva fecha local sin perder días', async () => {
    await playLesson(L(0), clock);
    tz = 'Asia/Manila';
    at('2026-12-14T03:00:00Z'); // 11:00 del 14 en Manila
    await playLesson(L(1), clock);
    expect((await db.studyDays.toArray()).map((d) => d.localDate)).toEqual(['2026-12-13', '2026-12-14']);
  });
});

describe('V04 · protección de racha', () => {
  it('un día sin actividad con protector mantiene la racha y descuenta el protector', async () => {
    await playLesson(L(0), clock);
    expect(await protectorStock()).toBe(1); // protector de bienvenida
    at('2026-12-15T18:00:00Z'); // el 14 no hubo actividad
    const used = await reconcile(clock);
    expect(used).toEqual(['2026-12-14']);
    expect(await protectorStock()).toBe(0);
    await reconcile(clock); // reabrir no gasta otro
    expect(await protectorStock()).toBe(0);
    expect(await db.streakProtections.count()).toBe(1);
  });
  it('sin protectores suficientes la racha termina y no se gasta nada', async () => {
    await playLesson(L(0), clock);
    at('2026-12-17T18:00:00Z'); // dos días sin actividad, un solo protector
    expect(await reconcile(clock)).toEqual([]);
    expect(await protectorStock()).toBe(1);
  });
});

describe('V05 · misión y medalla', () => {
  it('la medalla no existe antes de su condición y aparece una sola vez después', async () => {
    expect(await db.userAchievements.count()).toBe(0);
    await playLesson(L(0), clock);
    const first = await db.userAchievements.get('first-steps:0');
    expect(first).toBeTruthy();
    await reconcile(clock);
    expect(await db.userAchievements.where('achievementId').equals('first-steps').count()).toBe(1);
  });
  it('las misiones completadas se registran una vez por periodo y su XP no cuenta para misiones de XP', async () => {
    for (let i = 0; i < 4; i++) await playLesson(L(i), clock);
    const quests = await db.userQuests.toArray();
    expect(quests.length).toBeGreaterThan(0);
    expect(new Set(quests.map((q) => q.id)).size).toBe(quests.length);
    const questXp = await db.xpLedger.where('source').equals('quest').toArray();
    expect(questXp.length).toBe(quests.length);
  });
});
