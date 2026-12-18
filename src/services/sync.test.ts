import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../database/db.ts';
import { deleteAllData } from './backup.ts';
import { resetSyncState, syncNow, type OutgoingRow, type RemoteRow, type SyncTransport } from './sync.ts';

/** Servidor en memoria con sello de tiempo creciente, como el de Supabase. */
class FakeServer implements SyncTransport {
  rows = new Map<string, RemoteRow>();
  tick = 0;
  pushes = 0;
  async pull(since: string | null, limit: number) {
    return [...this.rows.values()]
      .filter((r) => since === null || r.updatedAt >= since)
      .sort((a, b) => a.updatedAt.localeCompare(b.updatedAt))
      .slice(0, limit);
  }
  async push(rows: OutgoingRow[]) {
    this.pushes++;
    for (const r of rows) {
      this.rows.set(`${r.table}/${r.key}`, {
        table: r.table,
        key: r.key,
        data: structuredClone(r.data),
        updatedAt: String(++this.tick).padStart(8, '0'),
      });
    }
  }
}

const xp = (id: string, key: string, amount: number) => ({
  id,
  idempotencyKey: key,
  profileId: 'local',
  source: 'lesson' as const,
  amount,
  reason: 'test',
  occurredAt: 1,
  localDate: '2026-12-01',
  sourceRef: key,
});

/** Simula «otro dispositivo» vaciando la base local entre sincronizaciones. */
async function wipeLocal() {
  await deleteAllData();
}

beforeEach(async () => {
  await deleteAllData();
  await resetSyncState();
});

describe('sincronización', () => {
  it('sube lo local, y un dispositivo nuevo lo recibe sin duplicar', async () => {
    const server = new FakeServer();
    await db.xpLedger.bulkAdd([xp('a', 'k1', 10), xp('b', 'k2', 5)]);
    await db.studyDays.add({ localDate: '2026-12-01', lessonsCompleted: 1, exercisesAnswered: 3 });
    expect(await syncNow('u1', server)).toMatchObject({ pushed: 3 });

    await wipeLocal();
    await resetSyncState();
    const r = await syncNow('u1', server);
    expect(r).toMatchObject({ pulled: 3, applied: 3, pushed: 0 });
    expect(await db.xpLedger.count()).toBe(2);
    expect(await syncNow('u1', server)).toMatchObject({ applied: 0, pushed: 0 });
  });

  it('une dos dispositivos: suma los premios distintos y no repite el mismo', async () => {
    const server = new FakeServer();
    // Dispositivo A
    await db.xpLedger.bulkAdd([xp('a1', 'lesson:1', 10), xp('a2', 'only-a', 4)]);
    await syncNow('u1', server);
    // Dispositivo B: mismo premio con otro id local, más uno propio.
    await wipeLocal();
    await resetSyncState();
    await db.xpLedger.bulkAdd([xp('b1', 'lesson:1', 10), xp('b2', 'only-b', 7)]);
    await syncNow('u1', server);
    const keys = (await db.xpLedger.toArray()).map((r) => r.idempotencyKey).sort();
    expect(keys).toEqual(['lesson:1', 'only-a', 'only-b']);
    expect((await db.xpLedger.toArray()).reduce((s, r) => s + r.amount, 0)).toBe(21);
    // Y A recibe lo de B.
    await wipeLocal();
    await resetSyncState();
    await syncNow('u1', server);
    expect(await db.xpLedger.count()).toBe(3);
  });

  it('no sube una segunda vez lo que no cambió y sí lo modificado', async () => {
    const server = new FakeServer();
    await db.studyDays.add({ localDate: '2026-12-01', lessonsCompleted: 1, exercisesAnswered: 1 });
    await syncNow('u1', server);
    const before = server.pushes;
    await syncNow('u1', server);
    expect(server.pushes).toBe(before);
    await db.studyDays.put({ localDate: '2026-12-01', lessonsCompleted: 2, exercisesAnswered: 1 });
    expect(await syncNow('u1', server)).toMatchObject({ pushed: 1 });
  });

  it('ignora filas remotas inválidas o de tablas no permitidas', async () => {
    const server = new FakeServer();
    server.rows.set('x', {
      table: 'preferences',
      key: 'local',
      data: { profileId: 'local', locale: 'zh' },
      updatedAt: '1',
    });
    server.rows.set('y', { table: 'xpLedger', key: 'otra', data: { id: 'z', idempotencyKey: 'k' }, updatedAt: '2' });
    server.rows.set('z', { table: 'studyDays', key: '2026-12-02', data: 'texto', updatedAt: '3' });
    const r = await syncNow('u1', server);
    expect(r.applied).toBe(0);
    expect(await db.preferences.count()).toBe(0);
    expect(await db.xpLedger.count()).toBe(0);
  });

  it('al cambiar de cuenta olvida el estado anterior', async () => {
    const server = new FakeServer();
    await db.studyDays.add({ localDate: '2026-12-01', lessonsCompleted: 1, exercisesAnswered: 1 });
    await syncNow('u1', server);
    const other = new FakeServer();
    expect(await syncNow('u2', other)).toMatchObject({ pushed: 1 });
  });

  it('borrar los datos locales también borra el estado de sincronización', async () => {
    await db.syncState.put({ rowId: 'x', hash: 'h' });
    await deleteAllData();
    expect(await db.syncState.count()).toBe(0);
  });
});
