import { db, type PracticeRun } from '../database/db.ts';
import { newId, systemClock } from './clock.ts';
import type { Clock } from '../engines/clock.ts';

/** Guarda una práctica terminada (conversación o entrevista). Solo cifras: nunca audio ni lo que se dijo. */
export async function saveRun(r: Omit<PracticeRun, 'id' | 'at'>, clock: Clock = systemClock): Promise<PracticeRun> {
  const run = { ...r, id: newId(), at: clock.now() };
  await db.practiceRuns.add(run);
  return run;
}

/** Las últimas prácticas de un tipo, de la más reciente a la más antigua. */
export async function lastRuns(kind: PracticeRun['kind'], n = 5): Promise<PracticeRun[]> {
  return (await db.practiceRuns.where('kind').equals(kind).sortBy('at')).reverse().slice(0, n);
}
