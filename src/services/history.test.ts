import { beforeEach, describe, expect, it } from 'vitest';
import { db, SCHEMA_VERSION, USER_TABLES } from '../database/db.ts';
import type { Clock } from '../engines/clock.ts';
import { deleteAllData } from './backup.ts';
import { lastRuns, saveRun } from './history.ts';

let t = Date.UTC(2026, 11, 17, 12);
const clock: Clock = { now: () => (t += 1000), timeZone: () => 'America/Los_Angeles' };

beforeEach(async () => {
  await deleteAllData();
});

describe('historial de práctica', () => {
  it('guarda solo cifras, ordena de más reciente a más antigua y filtra por tipo', async () => {
    await saveRun({ kind: 'conversation', ref: 'greetings', data: { turns: 2, firstTry: 2, voice: 1 } }, clock);
    await saveRun({ kind: 'interview', ref: 'realistic', data: { official: true, correct: 6 } }, clock);
    await saveRun({ kind: 'conversation', ref: 'daily', data: { turns: 2, firstTry: 1, voice: 0 } }, clock);
    const conv = await lastRuns('conversation');
    expect(conv.map((r) => r.ref)).toEqual(['daily', 'greetings']);
    expect((await lastRuns('interview')).map((r) => r.ref)).toEqual(['realistic']);
    expect(await lastRuns('conversation', 1)).toHaveLength(1);
  });

  it('forma parte de los datos de usuario y del esquema 5', async () => {
    expect(SCHEMA_VERSION).toBe(5);
    expect(USER_TABLES).toContain('practiceRuns');
    await saveRun({ kind: 'interview', ref: 'timed', data: { voice: 0 } }, clock);
    expect(await db.practiceRuns.count()).toBe(1);
    await deleteAllData();
    expect(await db.practiceRuns.count()).toBe(0);
  });
});
