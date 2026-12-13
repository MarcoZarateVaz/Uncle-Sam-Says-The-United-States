import { describe, expect, it } from 'vitest';
import { gamificationConfig as cfg } from '../../config/gamification.ts';
import { achievementStatus, earnedKeys } from './achievements.ts';
import { chestContents } from './chests.ts';
import { afterAnswer, regenerate } from './energy.ts';
import { levelFromXp, xpForLevel } from './levels.ts';
import { periodKey, questProgress, selectQuests } from './quests.ts';
import { repeatFactor, rewardsForLesson, rewardsForLevels, rewardsForStreak } from './rewards.ts';
import { computeStreak, monthGrid, planProtections, streakStart } from '../progress/streak.ts';

const lesson = {
  attemptId: 'a1',
  localDate: '2026-12-13',
  evaluable: 6,
  errors: 0,
  correct: 6,
  maxCorrectRun: 6,
  priorCompletionsToday: 0,
  lessonsTodayBefore: 3,
  dailyGoalLessons: 1,
};

describe('configuración', () => {
  it('tabla de XP de S29 y 100 niveles con 10 rangos', () => {
    expect(cfg.xp).toMatchObject({ lesson: 10, perfectLesson: 15, review: 10, simulation: 75, dailyMission: 20 });
    expect(cfg.levels.max).toBe(100);
    expect(cfg.levels.ranks).toBe(10);
    expect(cfg.quests.catalog.every((q) => q.requires.length === 0)).toBe(true);
  });
});

describe('XP de lección (S29)', () => {
  it('lección perfecta da 15 XP y una clave derivada del intento', () => {
    const r = rewardsForLesson(lesson, cfg);
    const xp = r.find((e) => e.idempotencyKey === 'xp:lesson:a1');
    expect(xp?.amount).toBe(15);
    expect(r.find((e) => e.idempotencyKey === 'xp:combo:a1')?.amount).toBe(2);
  });
  it('con errores da 10 XP', () => {
    expect(rewardsForLesson({ ...lesson, errors: 1, maxCorrectRun: 3 }, cfg).find((e) => e.kind === 'xp')?.amount).toBe(
      10,
    );
  });
  it('mismo input, mismas claves (idempotencia, V02)', () => {
    expect(rewardsForLesson(lesson, cfg)).toEqual(rewardsForLesson(lesson, cfg));
  });
  it('repetir la misma lección el mismo día rinde menos y luego nada (antifarmeo)', () => {
    expect(repeatFactor(0, cfg.antiFarming)).toBe(1);
    expect(repeatFactor(1, cfg.antiFarming)).toBe(0.5);
    expect(repeatFactor(3, cfg.antiFarming)).toBe(0);
    expect(rewardsForLesson({ ...lesson, priorCompletionsToday: 5 }, cfg).filter((e) => e.kind === 'xp')).toHaveLength(
      0,
    );
  });
  it('sin ninguna respuesta correcta no hay XP ni monedas, pero sí cuenta para el objetivo diario', () => {
    const r = rewardsForLesson({ ...lesson, correct: 0, errors: 6, lessonsTodayBefore: 0 }, cfg);
    expect(r.filter((e) => e.source === 'lesson')).toHaveLength(0);
    expect(r.map((e) => e.idempotencyKey)).toContain('xp:goal:2026-12-13');
  });
  it('lecciones triviales (pocas respuestas evaluables) no dan XP', () => {
    expect(rewardsForLesson({ ...lesson, evaluable: 1 }, cfg).filter((e) => e.kind === 'xp')).toHaveLength(0);
  });
  it('el objetivo diario se premia una sola vez por día local', () => {
    const first = rewardsForLesson({ ...lesson, lessonsTodayBefore: 0 }, cfg);
    expect(first.map((e) => e.idempotencyKey)).toContain('xp:goal:2026-12-13');
    expect(rewardsForLesson({ ...lesson, lessonsTodayBefore: 1 }, cfg).map((e) => e.idempotencyKey)).not.toContain(
      'xp:goal:2026-12-13',
    );
  });
});

describe('niveles (S30)', () => {
  it('curva progresiva y tope en 100', () => {
    expect(levelFromXp(0, cfg.levels)).toMatchObject({ level: 1, rank: 1, xpForNext: 40 });
    expect(levelFromXp(40, cfg.levels).level).toBe(2);
    expect(levelFromXp(xpForLevel(11, cfg.levels), cfg.levels)).toMatchObject({ level: 11, rank: 2 });
    expect(levelFromXp(10 ** 9, cfg.levels)).toMatchObject({ level: 100, rank: 10, isMax: true });
  });
  it('cada nivel ganado da monedas con clave única por nivel', () => {
    const r = rewardsForLevels(0, xpForLevel(5, cfg.levels), 'x', cfg);
    expect(r.filter((e) => e.kind === 'coins').map((e) => e.idempotencyKey)).toEqual([
      'coins:level:2',
      'coins:level:3',
      'coins:level:4',
      'coins:level:5',
    ]);
    expect(r.find((e) => e.kind === 'chest')?.idempotencyKey).toBe('chest:level:5');
  });
});

describe('rachas por día local (S31, V03, V04)', () => {
  it('un día protegido mantiene la racha sin sumar', () => {
    const r = computeStreak(['2026-12-10', '2026-12-12'], '2026-12-13', ['2026-12-11']);
    expect(r.current).toBe(2);
    expect(computeStreak(['2026-12-10', '2026-12-12'], '2026-12-13').current).toBe(1);
  });
  it('planifica protectores solo si alcanzan para todo el hueco', () => {
    const days = ['2026-12-09', '2026-12-10'];
    expect(planProtections(days, [], '2026-12-12', 1)).toEqual(['2026-12-11']);
    expect(planProtections(days, [], '2026-12-13', 1)).toEqual([]);
    expect(planProtections(days, [], '2026-12-13', 2)).toEqual(['2026-12-11', '2026-12-12']);
    expect(planProtections(days, [], '2026-12-11', 2)).toEqual([]);
  });
  it('los hitos llevan el inicio de la racha en la clave', () => {
    const start = streakStart(['2026-12-07', '2026-12-08', '2026-12-09'], '2026-12-09');
    expect(start).toBe('2026-12-07');
    const r = rewardsForStreak(7, start, 0, 'x', cfg);
    expect(r.map((e) => e.idempotencyKey)).toContain('coins:streak:2026-12-07:7');
    expect(r.find((e) => e.kind === 'protector')).toBeTruthy();
    expect(
      rewardsForStreak(7, start, cfg.streak.maxProtectors, 'x', cfg).find((e) => e.kind === 'protector'),
    ).toBeUndefined();
  });
  it('calendario: hoy, estudiado, protegido, sin actividad y futuro', () => {
    const grid = monthGrid('2026-12', '2026-12-13', ['2026-12-10', '2026-12-12'], ['2026-12-11']);
    const at = (d: string) => grid.find((g) => g.date === d)?.state;
    expect(grid[0]?.date).toBe('2026-11-30'); // empieza en lunes
    expect([at('2026-12-09'), at('2026-12-10'), at('2026-12-11'), at('2026-12-13'), at('2026-12-14')]).toEqual([
      'none',
      'studied',
      'protected',
      'today',
      'future',
    ]);
  });
});

describe('misiones (S35)', () => {
  it('periodo semanal empieza en lunes local', () => {
    expect(periodKey('weekly', '2026-12-13')).toBe('2026-12-07');
    expect(periodKey('daily', '2026-12-13')).toBe('2026-12-13');
  });
  it('selección determinista, sin métricas repetidas y sin micrófono obligatorio', () => {
    const a = selectQuests('daily', '2026-12-13', cfg);
    expect(a).toEqual(selectQuests('daily', '2026-12-13', cfg));
    expect(a).toHaveLength(cfg.quests.dailyCount);
    expect(new Set(a.map((q) => q.metric)).size).toBe(a.length);
  });
  it('progreso con tope en el objetivo', () => {
    const q = cfg.quests.catalog[0]!;
    expect(
      questProgress(q, { lessons: 5, correct: 0, lessonXp: 0, perfectLessons: 0, studyDays: 0, minutes: 0 }),
    ).toEqual({ value: q.target, done: true });
  });
});

describe('medallas (S36, V05)', () => {
  const zero = {
    lessons: 0,
    correct: 0,
    totalXp: 0,
    streakRecord: 0,
    perfectLessons: 0,
    studyDays: 0,
    quests: 0,
    level: 1,
  };
  it('no se conceden antes de cumplir la condición', () => {
    expect(earnedKeys(zero, cfg)).toEqual([]);
    expect(earnedKeys({ ...zero, lessons: 1 }, cfg)).toEqual([{ id: 'first-steps', tier: 0 }]);
  });
  it('logros progresivos por niveles', () => {
    const s = achievementStatus(cfg.achievements[0]!, { ...zero, lessons: 12 });
    expect(s.earnedTiers).toBe(2);
    expect(s.nextTarget).toBe(50);
  });
});

describe('cofres (S34)', () => {
  it('contenido fijado por la clave y dentro del rango anunciado', () => {
    const a = chestContents('chest:goal:2026-12-13', 'common', cfg);
    expect(a).toEqual(chestContents('chest:goal:2026-12-13', 'common', cfg));
    expect(a.coins).toBeGreaterThanOrEqual(5);
    expect(a.coins).toBeLessThanOrEqual(10);
    expect(chestContents('k', 'legendary', cfg).protector).toBe(true);
  });
});

describe('vidas opcionales (S32)', () => {
  const e = cfg.energy;
  it('los fallos técnicos o no evaluables no restan', () => {
    const s = { lives: 5, updatedAt: 0 };
    expect(afterAnswer(s, 'technical_error', 1, e).lives).toBe(5);
    expect(afterAnswer(s, 'not_evaluable', 1, e).lives).toBe(5);
    expect(afterAnswer(s, 'incorrect', 1, e).lives).toBe(4);
  });
  it('recupera con el tiempo hasta el máximo', () => {
    expect(regenerate({ lives: 3, updatedAt: 0 }, e.regenMinutes * 60_000, e).lives).toBe(4);
    expect(regenerate({ lives: 3, updatedAt: 0 }, 10 ** 9, e).lives).toBe(5);
  });
});
