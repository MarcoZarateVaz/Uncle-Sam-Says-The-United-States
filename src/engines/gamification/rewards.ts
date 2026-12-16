import type { ChestRarity, GamificationConfig } from './types.ts';
import { levelFromXp } from './levels.ts';

/**
 * Movimiento del ledger que proponen los motores (ARCHITECTURE §5). Los servicios lo escriben
 * de forma atómica; la clave de idempotencia se deriva del hecho que premia, nunca de la hora.
 */
export interface RewardEntry {
  kind: 'xp' | 'coins' | 'protector' | 'chest';
  amount: number;
  source:
    'lesson' | 'bonus' | 'goal' | 'quest' | 'achievement' | 'level' | 'streak' | 'chest' | 'protection' | 'purchase';
  /** Clave de i18n del motivo (rewards.reason.*). */
  reason: string;
  idempotencyKey: string;
  /** Hecho que lo origina: intento de lección, misión, medalla… */
  sourceRef: string;
  rarity?: ChestRarity;
}

export interface LessonRewardInput {
  attemptId: string;
  localDate: string;
  evaluable: number;
  errors: number;
  /** Respuestas correctas del primer paso: sin ninguna, terminar la lección no da XP (S29). */
  correct: number;
  maxCorrectRun: number;
  /** Veces que esta misma lección ya se completó hoy, sin contar este intento. */
  priorCompletionsToday: number;
  /** Lecciones completadas hoy antes de esta. */
  lessonsTodayBefore: number;
  dailyGoalLessons: number;
}

/** Factor contra el farmeo (S29): repetir la misma lección el mismo día rinde menos y luego nada. */
export function repeatFactor(prior: number, cfg: GamificationConfig['antiFarming']): number {
  if (prior < cfg.fullRewardRepeatsPerDay) return 1;
  if (prior < cfg.fullRewardRepeatsPerDay + cfg.reducedRewardRepeatsPerDay) return cfg.reducedFactor;
  return 0;
}

export function isPerfect(evaluable: number, errors: number): boolean {
  return evaluable > 0 && errors === 0;
}

/** Recompensas puras de una lección completada (S29, S33). Sin efectos: mismo input, mismas claves. */
export function rewardsForLesson(input: LessonRewardInput, cfg: GamificationConfig): RewardEntry[] {
  const out: RewardEntry[] = [];
  const ref = input.attemptId;
  const counts = input.evaluable >= cfg.antiFarming.minEvaluableAnswers && input.correct > 0;
  const factor = counts ? repeatFactor(input.priorCompletionsToday, cfg.antiFarming) : 0;
  const perfect = isPerfect(input.evaluable, input.errors);
  if (factor > 0) {
    const base = perfect ? cfg.xp.perfectLesson : cfg.xp.lesson;
    out.push({
      kind: 'xp',
      amount: Math.round(base * factor),
      source: 'lesson',
      reason: factor < 1 ? 'repeat' : perfect ? 'perfect' : 'lesson',
      idempotencyKey: `xp:lesson:${ref}`,
      sourceRef: ref,
    });
    const combo = Math.min(
      cfg.bonus.comboMax,
      Math.floor(input.maxCorrectRun / cfg.bonus.comboEvery) * cfg.bonus.comboXp,
    );
    if (combo > 0) {
      out.push({
        kind: 'xp',
        amount: Math.round(combo * factor),
        source: 'bonus',
        reason: 'combo',
        idempotencyKey: `xp:combo:${ref}`,
        sourceRef: ref,
      });
    }
    const coins = cfg.coins.lesson + (perfect ? cfg.coins.perfectLesson : 0);
    out.push({
      kind: 'coins',
      amount: Math.round(coins * factor),
      source: 'lesson',
      reason: 'lesson',
      idempotencyKey: `coins:lesson:${ref}`,
      sourceRef: ref,
    });
  }
  // El objetivo diario se cumple con lecciones completadas, aunque sean repeticiones.
  const goal = Math.max(1, input.dailyGoalLessons);
  if (input.lessonsTodayBefore < goal && input.lessonsTodayBefore + 1 >= goal) {
    const day = input.localDate;
    out.push(
      {
        kind: 'xp',
        amount: cfg.bonus.dailyGoalXp,
        source: 'goal',
        reason: 'goal',
        idempotencyKey: `xp:goal:${day}`,
        sourceRef: ref,
      },
      {
        kind: 'coins',
        amount: cfg.bonus.dailyGoalCoins,
        source: 'goal',
        reason: 'goal',
        idempotencyKey: `coins:goal:${day}`,
        sourceRef: ref,
      },
      {
        kind: 'chest',
        amount: 1,
        rarity: 'common',
        source: 'goal',
        reason: 'goal',
        idempotencyKey: `chest:goal:${day}`,
        sourceRef: ref,
      },
    );
  }
  return out.filter((e) => e.amount > 0);
}

/** Lecciones que cumplen el objetivo diario de N minutos. */
export function dailyGoalLessons(minutes: number, cfg: GamificationConfig): number {
  return Math.max(1, Math.round((minutes / 5) * cfg.dailyGoalLessonsPerFiveMinutes));
}

/** Premios por subir de nivel (S30, S33): monedas por nivel y un cofre especial cada 5 niveles. */
export function rewardsForLevels(
  xpBefore: number,
  xpAfter: number,
  ref: string,
  cfg: GamificationConfig,
): RewardEntry[] {
  const from = levelFromXp(xpBefore, cfg.levels).level;
  const to = levelFromXp(xpAfter, cfg.levels).level;
  const out: RewardEntry[] = [];
  for (let level = from + 1; level <= to; level++) {
    out.push({
      kind: 'coins',
      amount: cfg.coins.levelUp,
      source: 'level',
      reason: 'level',
      idempotencyKey: `coins:level:${level}`,
      sourceRef: ref,
    });
    if (level % 5 === 0) {
      out.push({
        kind: 'chest',
        amount: 1,
        rarity: level % 25 === 0 ? 'epic' : 'special',
        source: 'level',
        reason: 'level',
        idempotencyKey: `chest:level:${level}`,
        sourceRef: ref,
      });
    }
  }
  return out;
}

export function milestoneChest(milestone: number): ChestRarity | null {
  if (milestone >= 100) return 'legendary';
  if (milestone >= 30) return 'epic';
  if (milestone >= 7) return 'special';
  return null;
}

/**
 * Premios de hitos de racha (S31). La clave incluye el inicio de la racha: una racha nueva vuelve
 * a ganar sus hitos, pero recargar o repetir nunca los duplica (V02).
 */
export function rewardsForStreak(
  current: number,
  start: string | null,
  protectorStock: number,
  ref: string,
  cfg: GamificationConfig,
): RewardEntry[] {
  if (!start) return [];
  const out: RewardEntry[] = [];
  let stock = protectorStock;
  for (const m of cfg.streak.milestones) {
    if (current < m) break;
    const key = `streak:${start}:${m}`;
    out.push({
      kind: 'coins',
      amount: cfg.coins.streakMilestone,
      source: 'streak',
      reason: 'streak',
      idempotencyKey: `coins:${key}`,
      sourceRef: ref,
    });
    if (cfg.streak.protectorMilestones.includes(m) && stock < cfg.streak.maxProtectors) {
      out.push({
        kind: 'protector',
        amount: 1,
        source: 'streak',
        reason: 'streak',
        idempotencyKey: `protector:${key}`,
        sourceRef: ref,
      });
      stock++;
    }
    const rarity = milestoneChest(m);
    if (rarity)
      out.push({
        kind: 'chest',
        amount: 1,
        rarity,
        source: 'streak',
        reason: 'streak',
        idempotencyKey: `chest:${key}`,
        sourceRef: ref,
      });
  }
  return out;
}
