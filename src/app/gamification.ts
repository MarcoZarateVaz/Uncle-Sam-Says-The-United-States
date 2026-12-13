import { useLiveQuery } from 'dexie-react-hooks';
import { gamificationConfig as cfg } from '../config/gamification.ts';
import { db, type Chest, type UserAchievement } from '../database/db.ts';
import { allAchievements, type AchievementStatus } from '../engines/gamification/achievements.ts';
import { periodKey, periodRange, questProgress, selectQuests } from '../engines/gamification/quests.ts';
import type { QuestDef } from '../config/gamification.ts';
import { computeStreak, nextMilestone, type StreakSummary } from '../engines/progress/streak.ts';
import { todayLocal } from '../services/clock.ts';
import { achievementMetrics } from '../services/gamification.ts';
import { protectorStock, streakInputs, totalXp } from '../services/wallet.ts';

export interface StreakView extends StreakSummary {
  days: string[];
  shielded: string[];
  protectors: number;
  next: number | null;
  today: string;
  goalDone: boolean;
}

export function useStreakView(): StreakView | undefined {
  return useLiveQuery(async () => {
    const today = todayLocal();
    const { days, shielded } = await streakInputs();
    const s = computeStreak(days, today, shielded);
    return {
      ...s,
      days,
      shielded,
      protectors: await protectorStock(),
      next: nextMilestone(s.current, cfg.streak.milestones),
      today,
      goalDone: (await db.xpLedger.where('idempotencyKey').equals(`xp:goal:${today}`).count()) > 0,
    };
  }, []);
}

export interface QuestView {
  def: QuestDef;
  periodKey: string;
  expiresOn: string;
  value: number;
  done: boolean;
  completedAt: number | null;
}

export function useQuests(): { daily: QuestView[]; weekly: QuestView[] } | undefined {
  return useLiveQuery(async () => {
    const today = todayLocal();
    const build = async (period: 'daily' | 'weekly') => {
      const key = periodKey(period, today);
      const { start, end } = periodRange(period, key);
      const attempts = (await db.lessonAttempts.toArray()).filter(
        (a) => a.completedLocalDate && a.completedLocalDate >= start && a.completedLocalDate <= end,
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
          if (r.source === 'lesson' || r.source === 'bonus') lessonXp += r.amount;
        });
      const { days } = await streakInputs();
      const metrics = {
        lessons: attempts.length,
        correct,
        lessonXp,
        perfectLessons: attempts.filter((a) => a.perfect).length,
        studyDays: days.filter((d) => d >= start && d <= end).length,
        minutes: 0,
      };
      return Promise.all(
        selectQuests(period, key, cfg).map(async (def) => {
          const row = await db.userQuests.get(`${def.id}:${key}`);
          const p = questProgress(def, metrics);
          // Lo registrado manda: una misión entregada se muestra completa aunque cambien los datos.
          return {
            def,
            periodKey: key,
            expiresOn: end,
            value: row ? def.target : p.value,
            done: Boolean(row),
            completedAt: row?.completedAt ?? null,
          };
        }),
      );
    };
    return { daily: await build('daily'), weekly: await build('weekly') };
  }, []);
}

export interface MedalView extends AchievementStatus {
  earned: UserAchievement[];
}

export function useMedals(): MedalView[] | undefined {
  return useLiveQuery(async () => {
    const earned = await db.userAchievements.toArray();
    const metrics = await achievementMetrics(todayLocal());
    return allAchievements(metrics, cfg).map((s) => ({
      ...s,
      earned: earned.filter((e) => e.achievementId === s.def.id).sort((a, b) => a.tier - b.tier),
    }));
  }, []);
}

export function useChests(): Chest[] | undefined {
  return useLiveQuery(
    () =>
      db.chests
        .orderBy('id')
        .toArray()
        .then((rows) => rows.sort((a, b) => b.grantedAt - a.grantedAt)),
    [],
  );
}

export interface AttemptRewards {
  xp: number;
  coins: number;
  xpBefore: number;
  chests: Chest[];
  quests: string[];
  medals: UserAchievement[];
  protectors: number;
  reasons: { reason: string; amount: number; kind: 'xp' | 'coins' }[];
}

/** Lo que se entregó por un intento, leído del ledger (Resultados no recalcula, ARCHITECTURE §4). */
export function useAttemptRewards(attemptId: string): AttemptRewards | undefined {
  return useLiveQuery(async () => {
    const xpRows = await db.xpLedger.where('sourceRef').equals(attemptId).toArray();
    const coinRows = await db.coinLedger.where('sourceRef').equals(attemptId).toArray();
    const xp = xpRows.reduce((s, r) => s + r.amount, 0);
    const reasons = [
      ...xpRows.map((r) => ({ reason: r.reason, amount: r.amount, kind: 'xp' as const })),
      ...coinRows.map((r) => ({ reason: r.reason, amount: r.amount, kind: 'coins' as const })),
    ];
    const prot = await db.inventoryLedger
      .where('sourceRef')
      .equals(attemptId)
      .filter((r) => r.delta > 0)
      .count();
    return {
      xp,
      coins: coinRows.reduce((s, r) => s + r.amount, 0),
      xpBefore: (await totalXp()) - xp,
      chests: await db.chests.where('sourceRef').equals(attemptId).toArray(),
      quests: (await db.userQuests.where('sourceRef').equals(attemptId).toArray()).map((q) => q.questId),
      medals: await db.userAchievements.where('sourceRef').equals(attemptId).toArray(),
      protectors: prot,
      reasons,
    };
  }, [attemptId]);
}
