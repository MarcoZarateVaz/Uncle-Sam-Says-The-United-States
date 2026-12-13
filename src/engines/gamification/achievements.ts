import type { AchievementDef, AchievementMetric, GamificationConfig } from './types.ts';

export type AchievementMetrics = Record<AchievementMetric, number>;

export interface AchievementStatus {
  def: AchievementDef;
  value: number;
  /** Niveles cuya condición se cumple con las métricas recalculadas (S36: nunca antes). */
  earnedTiers: number;
  nextTarget: number | null;
}

export function achievementStatus(def: AchievementDef, metrics: AchievementMetrics): AchievementStatus {
  const value = metrics[def.metric] ?? 0;
  const earnedTiers = def.tiers.filter((t) => value >= t.target).length;
  return { def, value, earnedTiers, nextTarget: def.tiers[earnedTiers]?.target ?? null };
}

export function allAchievements(metrics: AchievementMetrics, cfg: GamificationConfig): AchievementStatus[] {
  return cfg.achievements.map((d) => achievementStatus(d, metrics));
}

/** Claves de medalla (id + nivel) que la condición real permite conceder. */
export function earnedKeys(metrics: AchievementMetrics, cfg: GamificationConfig): { id: string; tier: number }[] {
  return allAchievements(metrics, cfg).flatMap((s) =>
    Array.from({ length: s.earnedTiers }, (_, tier) => ({ id: s.def.id, tier })),
  );
}
