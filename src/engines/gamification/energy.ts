import type { GamificationConfig } from './types.ts';
import type { Outcome } from '../assessment/types.ts';
import { countsAsAcademicError } from '../assessment/evaluate.ts';

/** Vidas opcionales (S32), detrás de la bandera `energy` (desactivada por defecto). */
export interface EnergyState {
  lives: number;
  updatedAt: number;
}

export function regenerate(state: EnergyState, now: number, cfg: GamificationConfig['energy']): EnergyState {
  if (state.lives >= cfg.max) return { lives: cfg.max, updatedAt: now };
  const step = cfg.regenMinutes * 60_000;
  const gained = Math.floor(Math.max(0, now - state.updatedAt) / step);
  if (gained === 0) return state;
  const lives = Math.min(cfg.max, state.lives + gained);
  return { lives, updatedAt: lives >= cfg.max ? now : state.updatedAt + gained * step };
}

/**
 * Solo un error académico consume una vida. Micrófono, conexión, respuestas no evaluables o
 * ambiguas y fallos técnicos nunca restan (S32). Sin vidas se puede seguir estudiando en práctica libre.
 */
export function afterAnswer(
  state: EnergyState,
  outcome: Outcome,
  now: number,
  cfg: GamificationConfig['energy'],
): EnergyState {
  const current = regenerate(state, now, cfg);
  if (!countsAsAcademicError(outcome) || current.lives === 0) return current;
  return { lives: current.lives - 1, updatedAt: current.lives === cfg.max ? now : current.updatedAt };
}

export function msUntilNextLife(state: EnergyState, now: number, cfg: GamificationConfig['energy']): number {
  if (state.lives >= cfg.max) return 0;
  const step = cfg.regenMinutes * 60_000;
  return step - ((now - state.updatedAt) % step);
}
