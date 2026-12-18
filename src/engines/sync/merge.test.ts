import { describe, expect, it } from 'vitest';
import { hashRow, mergeKeepingKey, mergeRow, rowKey, stableStringify, SYNCED_TABLES } from './merge.ts';

describe('unión entre dispositivos', () => {
  it('sin fila local se toma la remota', () => {
    const r = { id: 'a', idempotencyKey: 'k', amount: 5 };
    expect(mergeRow('xpLedger', undefined, r)).toBe(r);
  });

  it('los ledgers usan la clave de idempotencia y conservan la fila local (no duplican premios)', () => {
    const local = { id: 'L1', idempotencyKey: 'lesson:1:first', amount: 10 };
    const remote = { id: 'R9', idempotencyKey: 'lesson:1:first', amount: 10 };
    expect(rowKey('xpLedger', local)).toBe(rowKey('xpLedger', remote));
    expect(mergeKeepingKey('xpLedger', local, remote)).toEqual(local);
  });

  it('el progreso toma el máximo y lo completado no se pierde', () => {
    const local = {
      profileId: 'local',
      lessonId: 'l1',
      status: 'in_progress',
      completedCount: 1,
      bestAccuracy: 0.8,
      lastAccuracy: 0.8,
      lastCompletedAt: 100,
    };
    const remote = {
      profileId: 'local',
      lessonId: 'l1',
      status: 'completed',
      completedCount: 3,
      bestAccuracy: 0.7,
      lastAccuracy: 0.9,
      lastCompletedAt: 200,
    };
    const m = mergeRow('userProgress', local, remote);
    expect(m).toMatchObject({
      status: 'completed',
      completedCount: 3,
      bestAccuracy: 0.8,
      lastAccuracy: 0.9,
      lastCompletedAt: 200,
    });
    expect(mergeRow('userProgress', remote, local)).toEqual(m);
  });

  it('un cofre abierto en cualquier dispositivo queda abierto', () => {
    const closed = { id: 'c', idempotencyKey: 'k', openedAt: null };
    const open = { id: 'c', idempotencyKey: 'k', openedAt: 500 };
    expect(mergeRow('chests', closed, open)).toMatchObject({ openedAt: 500 });
    expect(mergeRow('chests', open, closed)).toMatchObject({ openedAt: 500 });
  });

  it('los días de estudio toman el máximo de cada contador', () => {
    const m = mergeRow(
      'studyDays',
      { localDate: '2026-12-01', lessonsCompleted: 1, exercisesAnswered: 9 },
      { localDate: '2026-12-01', lessonsCompleted: 2, exercisesAnswered: 4 },
    );
    expect(m).toEqual({ localDate: '2026-12-01', lessonsCompleted: 2, exercisesAnswered: 9 });
  });

  it('una lección terminada gana sobre una a medias; si ambas siguen, la más avanzada', () => {
    const a = { id: 'x', completedAt: null, position: 2 };
    const b = { id: 'x', completedAt: 10, position: 5 };
    expect(mergeRow('lessonAttempts', a, b)).toBe(b);
    expect(mergeRow('lessonAttempts', b, a)).toBe(b);
    expect(mergeRow('lessonAttempts', a, { id: 'x', completedAt: null, position: 4 })).toMatchObject({ position: 4 });
  });

  it('perfil y repaso eligen la fila más reciente; empata el local', () => {
    expect(mergeRow('profiles', { id: 'p', updatedAt: 1 }, { id: 'p', updatedAt: 2 })).toMatchObject({ updatedAt: 2 });
    const l = { id: 'p', updatedAt: 3, n: 'local' };
    expect(mergeRow('profiles', l, { id: 'p', updatedAt: 3, n: 'remote' })).toBe(l);
    expect(
      mergeRow('questionStats', { questionId: 'q', lastSeenAt: 9 }, { questionId: 'q', lastSeenAt: 5 }),
    ).toMatchObject({ lastSeenAt: 9 });
  });

  it('conserva la clave primaria local cuando la clave semántica coincide', () => {
    const local = { id: 'A', achievementId: 'ach', tier: 1, earnedAt: 50 };
    const remote = { id: 'B', achievementId: 'ach', tier: 1, earnedAt: 20 };
    expect(mergeKeepingKey('userAchievements', local, remote)).toEqual({
      id: 'A',
      achievementId: 'ach',
      tier: 1,
      earnedAt: 20,
    });
  });

  it('las huellas no dependen del orden de las claves y detectan cambios', () => {
    expect(hashRow({ a: 1, b: [1, 2] })).toBe(hashRow({ b: [1, 2], a: 1 }));
    expect(hashRow({ a: 1 })).not.toBe(hashRow({ a: 2 }));
    expect(stableStringify({ b: undefined, a: 1 })).toBe('{"a":1}');
  });

  it('nunca sincroniza preferencias, ajustes ni reportes', () => {
    for (const t of ['preferences', 'settings', 'reports', 'syncState']) expect(SYNCED_TABLES).not.toContain(t);
  });
});
