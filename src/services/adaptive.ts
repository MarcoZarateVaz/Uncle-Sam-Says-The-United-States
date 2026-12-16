import { createRandom } from '../engines/random.ts';
/**
 * Registro y consulta del aprendizaje adaptativo (S26–S28, S41). Cada respuesta evaluable de una lección,
 * de la práctica o del simulacro actualiza la ficha de su pregunta: repetición espaciada, dominio y rotación
 * salen de ahí. Todo es local y funciona sin conexión.
 */
import { db, type SimulationRecord } from '../database/db.ts';
import type { Clock } from '../engines/clock.ts';
import type { Outcome } from '../engines/assessment/types.ts';
import { buildQueues, type Queues } from '../engines/adaptive/queues.ts';
import { readiness, type Readiness } from '../engines/adaptive/readiness.ts';
import { recommend, type Recommendation } from '../engines/adaptive/recommend.ts';
import { pickQuestions, type QuestionRef } from '../engines/adaptive/rotation.ts';
import { newStats, recordAnswer, type QuestionStats } from '../engines/adaptive/stats.ts';
import { questionById, questions } from '../content/index.ts';
import { newId, systemClock } from './clock.ts';
import { resolveQuestion, type ProfileContext } from './questions.ts';

/** Tablas que toca `noteAnswer`: inclúyelas en la transacción de quien lo llama. */
export const ADAPTIVE_TABLES = ['questionStats'] as const;

export async function noteAnswer(
  a: { questionId: string; kind: string; outcome: Outcome; hints?: number },
  clock: Clock = systemClock,
): Promise<void> {
  const q = questionById.get(a.questionId);
  if (!q) return;
  const now = clock.now();
  const prev = (await db.questionStats.get(a.questionId)) ?? newStats(a.questionId, q.category, q.difficulty, now);
  const next = recordAnswer(prev, { kind: a.kind, outcome: a.outcome, hints: a.hints, now });
  if (next !== prev) await db.questionStats.put(next);
}

export async function recordSimulation(
  r: Omit<SimulationRecord, 'id' | 'at'>,
  clock: Clock = systemClock,
): Promise<void> {
  await db.simulations.add({ ...r, id: newId(), at: clock.now() });
}

export async function loadStats(): Promise<Map<string, QuestionStats>> {
  return new Map((await db.questionStats.toArray()).map((s) => [s.questionId, s]));
}

export interface Snapshot {
  now: number;
  poolSize: number;
  studied: number;
  readiness: Readiness;
  queues: Queues;
  recommendations: Recommendation[];
  byCategory: { category: string; studied: number; total: number; accuracy: number | null }[];
  stats: Map<string, QuestionStats>;
}

/** `pool` son las preguntas que se pueden calificar hoy (con respuesta verificada). */
export async function snapshot(pool: readonly QuestionRef[], clock: Clock = systemClock): Promise<Snapshot> {
  const now = clock.now();
  const stats = await loadStats();
  const inPool = [...stats.values()].filter((s) => pool.some((q) => q.id === s.questionId));
  const sims = await db.simulations.toArray();
  const hardWords = await db.vocabulary.filter((w) => w.difficult).count();
  const cats = new Map<string, { total: number; studied: number; n: number; ok: number }>();
  for (const q of pool) {
    const c = cats.get(q.category) ?? { total: 0, studied: 0, n: 0, ok: 0 };
    c.total++;
    const s = stats.get(q.id);
    if (s && s.appearances > 0) {
      c.studied++;
      c.n += s.appearances;
      c.ok += s.correct;
    }
    cats.set(q.category, c);
  }
  return {
    now,
    poolSize: pool.length,
    studied: inPool.filter((s) => s.appearances > 0).length,
    readiness: readiness({ stats: inPool, simulations: sims, now, poolSize: pool.length }),
    queues: buildQueues(pool, stats, now),
    recommendations: recommend(inPool, now, hardWords),
    byCategory: [...cats.entries()].map(([category, c]) => ({
      category,
      studied: c.studied,
      total: c.total,
      accuracy: c.n ? c.ok / c.n : null,
    })),
    stats,
  };
}

export type PracticeMode = 'review' | 'errors' | 'new' | 'mixed' | 'random' | 'topic' | 'due' | 'quick';

/** Elige las preguntas de una práctica. El repaso y los errores solo usan contenido ya estudiado. */
export function selectForPractice(
  mode: PracticeMode,
  pool: readonly QuestionRef[],
  snap: Pick<Snapshot, 'queues' | 'stats' | 'now'>,
  opts: { count: number; seed: string; exclude?: ReadonlySet<string>; category?: string },
): QuestionRef[] {
  if (mode === 'random') {
    // Azar puro con semilla (S41-R03): sin prioridades, sin repetir dentro de la sesión.
    return createRandom(`random:${opts.seed}`)
      .shuffle(pool.filter((q) => !opts.exclude?.has(q.id)))
      .slice(0, opts.count);
  }
  if (mode === 'topic') {
    const inTopic = pool.filter((q) => q.category === opts.category);
    return pickQuestions(inTopic, snap.stats, {
      count: opts.count,
      seed: opts.seed,
      now: snap.now,
      exclude: opts.exclude,
    });
  }
  const byId = new Map(pool.map((q) => [q.id, q]));
  const ids =
    mode === 'review'
      ? [...snap.queues.due, ...snap.queues.maintenance, ...snap.queues.upcoming]
      : mode === 'due'
        ? snap.queues.due
        : mode === 'errors'
          ? snap.queues.errors
          : mode === 'new'
            ? snap.queues.new
            : null;
  const from = ids ? [...new Set(ids)].map((id) => byId.get(id)).filter((q): q is QuestionRef => !!q) : pool;
  if (mode === 'review' || mode === 'errors' || mode === 'due') {
    // Respeta el orden de prioridad de las colas (vencidas primero) en vez de reordenar al azar.
    return from.filter((q) => !opts.exclude?.has(q.id)).slice(0, opts.count);
  }
  return pickQuestions(from, snap.stats, {
    count: opts.count,
    seed: opts.seed,
    now: snap.now,
    exclude: opts.exclude,
    balance: true,
  });
}

/** Preguntas que se pueden calificar hoy: con respuesta verificada y sin datos de perfil que falten. */
export function gradableRefs(ctx: ProfileContext): QuestionRef[] {
  return questions
    .map((q) => resolveQuestion(q, ctx))
    .filter((r) => !r.missingProfileData && r.concepts.length > 0)
    .map((r) => {
      const q = questionById.get(r.id);
      return { id: r.id, category: q?.category ?? '', difficulty: q?.difficulty ?? 3 };
    });
}

/** Duraciones del centro de práctica (S42-R03) y su número de preguntas: unos 40 s por pregunta escrita. */
export const DURATIONS = [2, 5, 10, 15] as const;
export const questionsFor = (minutes: number): number => Math.max(1, Math.round((minutes * 60) / 40));
