import type { GamificationConfig } from './types.ts';

/** XP necesario para pasar del nivel n al n+1 (curva lineal creciente, configurable, S30). */
export function xpToNext(level: number, cfg: GamificationConfig['levels']): number {
  return cfg.firstLevelXp + cfg.stepXp * (level - 1);
}

/** XP total acumulado para alcanzar el nivel n. */
export function xpForLevel(level: number, cfg: GamificationConfig['levels']): number {
  const n = level - 1;
  return n * cfg.firstLevelXp + (cfg.stepXp * n * (n - 1)) / 2;
}

export interface LevelInfo {
  level: number;
  /** Rango 1..ranks (nombres provisionales, ADR-015). */
  rank: number;
  totalXp: number;
  xpIntoLevel: number;
  /** XP del nivel actual al siguiente; 0 en el nivel máximo. */
  xpForNext: number;
  isMax: boolean;
}

export function levelFromXp(totalXp: number, cfg: GamificationConfig['levels']): LevelInfo {
  const xp = Math.max(0, Math.floor(totalXp));
  let level = 1;
  while (level < cfg.max && xpForLevel(level + 1, cfg) <= xp) level++;
  const isMax = level >= cfg.max;
  const perRank = Math.ceil(cfg.max / cfg.ranks);
  return {
    level,
    rank: Math.min(cfg.ranks, Math.floor((level - 1) / perRank) + 1),
    totalXp: xp,
    xpIntoLevel: xp - xpForLevel(level, cfg),
    xpForNext: isMax ? 0 : xpToNext(level, cfg),
    isMax,
  };
}
