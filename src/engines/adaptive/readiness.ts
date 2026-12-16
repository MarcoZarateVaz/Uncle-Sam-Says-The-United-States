/**
 * Indicador de preparación («Readiness Score», nombre provisional, S28). Es una estimación de práctica con
 * desglose: nunca una probabilidad de aprobar y nunca con datos de habilidades que no se han practicado.
 */
import { SKILLS, type Skill } from './skills.ts';
import { masteryOf } from './mastery.ts';
import type { QuestionStats } from './stats.ts';

export const COMPONENTS = [...SKILLS, 'simulations', 'consistency'] as const;
export type Component = (typeof COMPONENTS)[number];

export interface ReadinessConfig {
  weights: Record<Component, number>;
  /** Evidencia mínima: preguntas con dominio estimado (cívico), respuestas por habilidad, simulacros, respuestas recientes. */
  min: { civicQuestions: number; skillAnswers: number; simulations: number; consistencyAnswers: number };
  simulationsConsidered: number;
}

export const readinessConfig: ReadinessConfig = {
  weights: {
    civic: 0.4,
    listening: 0.1,
    reading: 0.05,
    writing: 0.1,
    speaking: 0.1,
    simulations: 0.15,
    consistency: 0.1,
  },
  min: { civicQuestions: 10, skillAnswers: 6, simulations: 1, consistencyAnswers: 20 },
  simulationsConsidered: 3,
};

export interface SimulationResult {
  at: number;
  correct: number;
  incorrect: number;
  /** Sale de la regla oficial de la versión elegida; un entrenamiento adaptativo no cuenta aquí (S41-R02). */
  official: boolean;
}

export interface ComponentScore {
  component: Component;
  /** null = evidencia insuficiente: no se estima. */
  score: number | null;
  evidence: number;
  needed: number;
}

export interface Readiness {
  overall: number | null;
  /** Fracción del peso total con evidencia, para decir cuánto de la estimación está respaldado. */
  covered: number;
  components: ComponentScore[];
}

export interface ReadinessInput {
  stats: readonly QuestionStats[];
  simulations: readonly SimulationResult[];
  now: number;
  /** Cuántas preguntas tiene el banco activo, para presentar la cobertura. */
  poolSize: number;
}

/** Respuestas más recientes de todas las preguntas, de la más antigua a la más reciente. */
function recentAnswers(stats: readonly QuestionStats[]): boolean[] {
  return stats
    .flatMap((s) => s.card.history.map((h) => ({ at: h.at, ok: h.rating !== 1 })))
    .sort((a, b) => a.at - b.at)
    .map((x) => x.ok);
}

export function consistencyOf(answers: readonly boolean[], blocks = 4): number | null {
  const size = Math.floor(answers.length / blocks);
  if (size < 3) return null;
  const last = answers.slice(-size * blocks);
  const acc = Array.from({ length: blocks }, (_, b) => {
    const chunk = last.slice(b * size, (b + 1) * size);
    return chunk.filter(Boolean).length / size;
  });
  const mean = acc.reduce((a, b) => a + b, 0) / blocks;
  const sd = Math.sqrt(acc.reduce((a, b) => a + (b - mean) ** 2, 0) / blocks);
  return Math.round(100 * (1 - Math.min(1, sd * 2)));
}

export function readiness(input: ReadinessInput, cfg: ReadinessConfig = readinessConfig): Readiness {
  const { stats, now } = input;
  const comps: ComponentScore[] = [];

  const withMastery = stats.map((s) => masteryOf(s, now)).filter((m): m is number => m !== null);
  comps.push({
    component: 'civic',
    score:
      withMastery.length >= cfg.min.civicQuestions
        ? Math.round(withMastery.reduce((a, b) => a + b, 0) / withMastery.length)
        : null,
    evidence: withMastery.length,
    needed: cfg.min.civicQuestions,
  });

  for (const skill of SKILLS.filter((s): s is Exclude<Skill, 'civic'> => s !== 'civic')) {
    let n = 0;
    let ok = 0;
    for (const s of stats) {
      const t = s.bySkill[skill];
      if (t) {
        n += t.n;
        ok += t.correct;
      }
    }
    comps.push({
      component: skill,
      score: n >= cfg.min.skillAnswers ? Math.round((100 * ok) / n) : null,
      evidence: n,
      needed: cfg.min.skillAnswers,
    });
  }

  const sims = input.simulations
    .filter((s) => s.official)
    .sort((a, b) => b.at - a.at)
    .slice(0, cfg.simulationsConsidered);
  comps.push({
    component: 'simulations',
    score:
      sims.length >= cfg.min.simulations
        ? Math.round(
            (100 * sims.reduce((a, s) => a + s.correct / Math.max(1, s.correct + s.incorrect), 0)) / sims.length,
          )
        : null,
    evidence: sims.length,
    needed: cfg.min.simulations,
  });

  const answers = recentAnswers(stats);
  comps.push({
    component: 'consistency',
    score: answers.length >= cfg.min.consistencyAnswers ? consistencyOf(answers) : null,
    evidence: answers.length,
    needed: cfg.min.consistencyAnswers,
  });

  const have = comps.filter((c) => c.score !== null);
  const wsum = have.reduce((a, c) => a + cfg.weights[c.component], 0);
  const total = COMPONENTS.reduce((a, c) => a + cfg.weights[c], 0);
  const civicOk = comps[0]?.score !== null;
  return {
    // Sin conocimiento cívico estimado no se da una cifra global: sería inventarla.
    overall:
      civicOk && wsum > 0
        ? Math.round(have.reduce((a, c) => a + (c.score ?? 0) * cfg.weights[c.component], 0) / wsum)
        : null,
    covered: total ? wsum / total : 0,
    components: comps,
  };
}
