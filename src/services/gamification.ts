import { gamificationConfig as cfg } from '../config/gamification.ts';
import { db, LOCAL_PROFILE_ID, type LessonAttempt } from '../database/db.ts';
import { localDate, type Clock } from '../engines/clock.ts';
import { earnedKeys, type AchievementMetrics } from '../engines/gamification/achievements.ts';
import { chestContents } from '../engines/gamification/chests.ts';
import { levelFromXp } from '../engines/gamification/levels.ts';
import {
  periodKey,
  periodRange,
  questProgress,
  selectQuests,
  type PeriodMetrics,
} from '../engines/gamification/quests.ts';
import {
  dailyGoalLessons,
  rewardsForLesson,
  rewardsForLevels,
  rewardsForStreak,
  type RewardEntry,
} from '../engines/gamification/rewards.ts';
import { computeStreak, planProtections, streakStart } from '../engines/progress/streak.ts';
import { countsAsAcademicError } from '../engines/assessment/evaluate.ts';
import { newId, systemClock } from './clock.ts';
import { coinBalance, protectorStock, streakInputs, totalXp } from './wallet.ts';

export { coinBalance, protectorStock, totalXp };

/** Tablas que toca la entrega de premios; siempre dentro de una sola transacción `rw`. */
export const REWARD_TABLES = [
  'xpLedger',
  'coinLedger',
  'inventoryLedger',
  'streakProtections',
  'chests',
  'userQuests',
  'userAchievements',
  'studyDays',
  'lessonAttempts',
  'exerciseAttempts',
  'profiles',
] as const;

/** Serializa la entrega entre pestañas cuando el navegador lo permite (ARCHITECTURE §5). */
export async function withRewardsLock<T>(fn: () => Promise<T>): Promise<T> {
  const locks = (globalThis.navigator as Navigator | undefined)?.locks;
  if (locks?.request) return locks.request('uss-rewards', fn) as Promise<T>;
  return fn();
}

interface Ctx {
  now: number;
  day: string;
}

/**
 * Escribe movimientos del ledger. Una clave ya usada no vuelve a escribirse (V02): devuelve
 * solo lo que se aplicó ahora. Debe llamarse dentro de una transacción con REWARD_TABLES.
 */
export async function applyRewards(entries: readonly RewardEntry[], ctx: Ctx): Promise<RewardEntry[]> {
  const applied: RewardEntry[] = [];
  for (const e of entries) {
    const base = {
      id: newId(),
      idempotencyKey: e.idempotencyKey,
      profileId: LOCAL_PROFILE_ID,
      source: e.source,
      amount: e.amount,
      reason: e.reason,
      occurredAt: ctx.now,
      localDate: ctx.day,
      sourceRef: e.sourceRef,
    };
    if (e.kind === 'xp') {
      if (await db.xpLedger.where('idempotencyKey').equals(e.idempotencyKey).count()) continue;
      await db.xpLedger.add(base);
    } else if (e.kind === 'coins') {
      if (await db.coinLedger.where('idempotencyKey').equals(e.idempotencyKey).count()) continue;
      const balance = await coinBalance();
      if (balance + e.amount < 0) continue; // nunca saldo negativo (S33)
      await db.coinLedger.add({ ...base, balanceAfter: balance + e.amount });
    } else if (e.kind === 'protector') {
      if (await db.inventoryLedger.where('idempotencyKey').equals(e.idempotencyKey).count()) continue;
      const stock = await protectorStock();
      if (e.amount > 0 && stock >= cfg.streak.maxProtectors) continue;
      if (stock + e.amount < 0) continue;
      await db.inventoryLedger.add({
        id: newId(),
        idempotencyKey: e.idempotencyKey,
        itemId: 'protector',
        delta: e.amount,
        reason: e.reason,
        occurredAt: ctx.now,
        sourceRef: e.sourceRef,
      });
    } else {
      if (await db.chests.where('idempotencyKey').equals(e.idempotencyKey).count()) continue;
      await db.chests.add({
        id: e.idempotencyKey,
        idempotencyKey: e.idempotencyKey,
        rarity: e.rarity ?? 'common',
        reason: e.reason,
        grantedAt: ctx.now,
        openedAt: null,
        sourceRef: e.sourceRef,
      });
    }
    applied.push(e);
  }
  return applied;
}

const validDays = async () => (await streakInputs()).days;
const protectedDays = async () => (await streakInputs()).shielded;

/**
 * Cubre con protectores los días sin actividad, si alcanzan para todo el hueco (S31, V04).
 * Idempotente: cada día protegido tiene su clave.
 */
async function protectStreak(ctx: Ctx, ref: string): Promise<string[]> {
  const days = planProtections(await validDays(), await protectedDays(), ctx.day, await protectorStock());
  for (const date of days) {
    const key = `protector:use:${date}`;
    if (await db.streakProtections.get(date)) continue;
    await db.streakProtections.add({ localDate: date, idempotencyKey: key, usedAt: ctx.now });
    await db.inventoryLedger.add({
      id: newId(),
      idempotencyKey: key,
      itemId: 'protector',
      delta: -1,
      reason: 'protection',
      occurredAt: ctx.now,
      sourceRef: ref,
    });
  }
  return days;
}

/** Métricas del periodo, recalculadas desde los hechos (nunca desde contadores sueltos). */
async function periodMetrics(start: string, end: string): Promise<PeriodMetrics> {
  const attempts = (await db.lessonAttempts.toArray()).filter(
    (a) =>
      a.completedAt !== null &&
      a.completedLocalDate !== undefined &&
      a.completedLocalDate >= start &&
      a.completedLocalDate <= end,
  );
  const correct = await db.exerciseAttempts
    .where('localDate')
    .between(start, end, true, true)
    .filter((r) => r.outcome === 'correct')
    .count();
  let lessonXp = 0;
  await db.xpLedger
    .where('localDate')
    .between(start, end, true, true)
    .each((r) => {
      // El XP de misiones no cuenta para misiones de XP (incidencia C04).
      if (r.source === 'lesson' || r.source === 'bonus') lessonXp += r.amount;
    });
  const studyDays = (await validDays()).filter((d) => d >= start && d <= end).length;
  return {
    lessons: attempts.length,
    correct,
    lessonXp,
    perfectLessons: attempts.filter((a) => a.perfect).length,
    studyDays,
    minutes: 0,
  };
}

async function grantQuests(ctx: Ctx, ref: string): Promise<RewardEntry[]> {
  const out: RewardEntry[] = [];
  for (const period of ['daily', 'weekly'] as const) {
    const key = periodKey(period, ctx.day);
    const range = periodRange(period, key);
    const quests = selectQuests(period, key, cfg);
    const metrics = await periodMetrics(range.start, range.end);
    let doneCount = 0;
    for (const q of quests) {
      const id = `${q.id}:${key}`;
      const already = await db.userQuests.get(id);
      if (already) {
        doneCount++;
        continue;
      }
      if (!questProgress(q, metrics).done) continue;
      doneCount++;
      await db.userQuests.add({
        id,
        questId: q.id,
        periodKey: key,
        period,
        status: 'completed',
        completedAt: ctx.now,
        expiresOn: range.end,
        sourceRef: ref,
      });
      out.push(
        ...(await applyRewards(
          [
            {
              kind: 'xp',
              amount: q.reward.xp,
              source: 'quest',
              reason: 'quest',
              idempotencyKey: `xp:quest:${id}`,
              sourceRef: ref,
            },
            {
              kind: 'coins',
              amount: q.reward.coins,
              source: 'quest',
              reason: 'quest',
              idempotencyKey: `coins:quest:${id}`,
              sourceRef: ref,
            },
          ],
          ctx,
        )),
      );
    }
    if (quests.length > 0 && doneCount === quests.length) {
      out.push(
        ...(await applyRewards(
          [
            {
              kind: 'chest',
              amount: 1,
              rarity: period === 'daily' ? 'special' : 'epic',
              source: 'quest',
              reason: 'allQuests',
              idempotencyKey: `chest:quests:${period}:${key}`,
              sourceRef: ref,
            },
          ],
          ctx,
        )),
      );
    }
  }
  return out;
}

export async function achievementMetrics(today: string): Promise<AchievementMetrics> {
  const attempts = await db.lessonAttempts.filter((a) => a.completedAt !== null).toArray();
  const correct = await db.exerciseAttempts.where('outcome').equals('correct').count();
  const xp = await totalXp();
  const days = await validDays();
  const streak = computeStreak(days, today, await protectedDays());
  return {
    lessons: attempts.length,
    correct,
    totalXp: xp,
    streakRecord: streak.record,
    perfectLessons: attempts.filter((a) => a.perfect).length,
    studyDays: days.length,
    quests: await db.userQuests.count(),
    level: levelFromXp(xp, cfg.levels).level,
  };
}

async function grantAchievements(ctx: Ctx, ref: string): Promise<RewardEntry[]> {
  const out: RewardEntry[] = [];
  for (const { id, tier } of earnedKeys(await achievementMetrics(ctx.day), cfg)) {
    const rowId = `${id}:${tier}`;
    if (await db.userAchievements.get(rowId)) continue;
    await db.userAchievements.add({ id: rowId, achievementId: id, tier, earnedAt: ctx.now, sourceRef: ref });
    const def = cfg.achievements.find((a) => a.id === id);
    const coins = def?.tiers[tier]?.coins ?? 0;
    out.push(
      ...(await applyRewards(
        [
          {
            kind: 'coins',
            amount: coins,
            source: 'achievement',
            reason: 'achievement',
            idempotencyKey: `coins:medal:${rowId}`,
            sourceRef: ref,
          },
        ],
        ctx,
      )),
    );
  }
  return out;
}

/** Racha de respuestas correctas seguidas en el primer paso de la lección. */
async function maxCorrectRun(attemptId: string): Promise<number> {
  const rows = await db.exerciseAttempts.where('lessonAttemptId').equals(attemptId).sortBy('answeredAt');
  let run = 0;
  let best = 0;
  for (const r of rows) {
    if (r.outcome === 'correct') best = Math.max(best, ++run);
    else if (countsAsAcademicError(r.outcome)) run = 0;
  }
  return best;
}

async function streakAndProgress(ctx: Ctx, ref: string, xpBefore: number): Promise<RewardEntry[]> {
  const out: RewardEntry[] = [];
  const days = await validDays();
  const shielded = await protectedDays();
  const streak = computeStreak(days, ctx.day, shielded);
  out.push(
    ...(await applyRewards(
      rewardsForStreak(streak.current, streakStart(days, ctx.day, shielded), await protectorStock(), ref, cfg),
      ctx,
    )),
  );
  out.push(...(await grantQuests(ctx, ref)));
  out.push(...(await applyRewards(rewardsForLevels(xpBefore, await totalXp(), ref, cfg), ctx)));
  out.push(...(await grantAchievements(ctx, ref)));
  return out;
}

/**
 * Premios de una lección recién cerrada. Se llama dentro de la transacción de completeLesson,
 * después de marcar el intento y el día de estudio. Todo o nada (S33: entrega atómica).
 */
export async function grantLessonRewards(
  attempt: LessonAttempt,
  summary: { evaluable: number; errors: number; correct: number },
  lessonsTodayBefore: number,
  ctx: Ctx,
): Promise<RewardEntry[]> {
  const ref = attempt.id;
  const xpBefore = await totalXp();
  await protectStreak(ctx, ref);
  const prior = await db.lessonAttempts
    .where('[profileId+lessonId]')
    .equals([attempt.profileId, attempt.lessonId])
    .filter((a) => a.id !== attempt.id && a.completedAt !== null && a.completedLocalDate === ctx.day)
    .count();
  const profile = await db.profiles.get(LOCAL_PROFILE_ID);
  const entries = rewardsForLesson(
    {
      attemptId: ref,
      localDate: ctx.day,
      evaluable: summary.evaluable,
      errors: summary.errors,
      correct: summary.correct,
      maxCorrectRun: await maxCorrectRun(ref),
      priorCompletionsToday: prior,
      lessonsTodayBefore,
      dailyGoalLessons: dailyGoalLessons(profile?.dailyGoalMinutes ?? 5, cfg),
    },
    cfg,
  );
  // Un protector de bienvenida, una sola vez.
  entries.push({
    kind: 'protector',
    amount: 1,
    source: 'streak',
    reason: 'welcome',
    idempotencyKey: 'protector:welcome',
    sourceRef: ref,
  });
  const applied = await applyRewards(entries, ctx);
  applied.push(...(await streakAndProgress(ctx, ref, xpBefore)));
  return applied;
}

/**
 * Reconciliación al abrir la app o el calendario: aplica protectores pendientes y
 * concede medallas cuya condición ya se cumple (S52). Nunca da XP por recargar (S29).
 */
export async function reconcile(clock: Clock = systemClock): Promise<string[]> {
  const now = clock.now();
  const ctx = { now, day: localDate(now, clock.timeZone()) };
  return withRewardsLock(() =>
    db.transaction(
      'rw',
      REWARD_TABLES.map((t) => db.table(t)),
      async () => {
        const used = await protectStreak(ctx, `reconcile:${ctx.day}`);
        await grantAchievements(ctx, `reconcile:${ctx.day}`);
        return used;
      },
    ),
  );
}

/** Abre un cofre: el contenido ya estaba fijado por su clave; abrir dos veces no duplica nada. */
export async function openChest(
  chestId: string,
  clock: Clock = systemClock,
): Promise<{ coins: number; protector: boolean } | null> {
  const now = clock.now();
  const ctx = { now, day: localDate(now, clock.timeZone()) };
  return withRewardsLock(() =>
    db.transaction(
      'rw',
      REWARD_TABLES.map((t) => db.table(t)),
      async () => {
        const chest = await db.chests.get(chestId);
        if (!chest) return null;
        const contents = chestContents(chest.idempotencyKey, chest.rarity, cfg);
        if (chest.openedAt === null) await db.chests.update(chestId, { openedAt: now });
        await applyRewards(
          [
            {
              kind: 'coins',
              amount: contents.coins,
              source: 'chest',
              reason: 'chest',
              idempotencyKey: `coins:chest:${chestId}`,
              sourceRef: chestId,
            },
            ...(contents.protector
              ? [
                  {
                    kind: 'protector' as const,
                    amount: 1,
                    source: 'chest' as const,
                    reason: 'chest',
                    idempotencyKey: `protector:chest:${chestId}`,
                    sourceRef: chestId,
                  },
                ]
              : []),
          ],
          ctx,
        );
        return contents;
      },
    ),
  );
}
