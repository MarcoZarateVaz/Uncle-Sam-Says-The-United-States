import { db } from '../database/db.ts';
import {
  hashRow,
  mergeKeepingKey,
  PRIMARY_FIELDS,
  rowKey,
  SYNCED_TABLES,
  type Row,
  type SyncedTable,
} from '../engines/sync/merge.ts';

/** Fila tal como la guarda el servidor. */
export interface RemoteRow {
  table: string;
  key: string;
  data: unknown;
  updatedAt: string;
}
export interface OutgoingRow {
  table: SyncedTable;
  key: string;
  data: Row;
}

/** Contrato con el servidor. Las pruebas usan una versión en memoria; la app usa Supabase (account.ts). */
export interface SyncTransport {
  /** Filas con `updatedAt >= since`, ordenadas por `updatedAt`, como mucho `limit`. */
  pull(since: string | null, limit: number): Promise<RemoteRow[]>;
  push(rows: OutgoingRow[]): Promise<void>;
}

export interface SyncResult {
  pulled: number;
  applied: number;
  pushed: number;
}

const PAGE = 1000;
const BATCH = 200;
const USER_KEY = 'sync.userId';
const CURSOR_KEY = 'sync.cursor';
const LAST_KEY = 'sync.lastAt';

const isRow = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v);
const isTable = (t: string): t is SyncedTable => (SYNCED_TABLES as readonly string[]).includes(t);

/** Una fila remota solo se acepta si trae su clave primaria y su clave coincide con la del servidor (datos no confiables). */
function acceptable(table: SyncedTable, key: string, data: unknown): data is Row {
  if (!isRow(data)) return false;
  for (const f of PRIMARY_FIELDS[table]) {
    const v = data[f];
    if (typeof v !== 'string' || v.length === 0) return false;
  }
  return rowKey(table, data) === key;
}

const rowId = (table: string, key: string) => `${table}\u0000${key}`;

let running: Promise<SyncResult> | null = null;

/** Sincroniza una vez. Si ya hay una en curso, devuelve la misma (sin duplicar peticiones). */
export function syncNow(userId: string, transport: SyncTransport): Promise<SyncResult> {
  running ??= run(userId, transport).finally(() => {
    running = null;
  });
  return running;
}

async function run(userId: string, transport: SyncTransport): Promise<SyncResult> {
  // Otra cuenta en este dispositivo: el estado de sincronización anterior no vale.
  const prev = (await db.settings.get(USER_KEY))?.value;
  if (prev !== userId) {
    await db.syncState.clear();
    await db.settings.bulkPut([
      { key: USER_KEY, value: userId },
      { key: CURSOR_KEY, value: null },
    ]);
  }
  let cursor = ((await db.settings.get(CURSOR_KEY))?.value as string | null | undefined) ?? null;

  const result: SyncResult = { pulled: 0, applied: 0, pushed: 0 };
  const known = new Map((await db.syncState.toArray()).map((r) => [r.rowId, r.hash]));

  // 1) Bajar y unir.
  for (;;) {
    const page = await transport.pull(cursor, PAGE);
    result.pulled += page.length;
    const byTable = new Map<SyncedTable, { key: string; data: Row }[]>();
    for (const r of page) {
      if (!isTable(r.table) || !acceptable(r.table, r.key, r.data)) continue;
      const list = byTable.get(r.table) ?? [];
      list.push({ key: r.key, data: r.data });
      byTable.set(r.table, list);
    }
    const newHashes: { rowId: string; hash: string }[] = [];
    await db.transaction(
      'rw',
      SYNCED_TABLES.map((t) => db.table(t)),
      async () => {
        for (const [table, rows] of byTable) {
          const local = new Map<string, Row>();
          for (const l of (await db.table(table).toArray()) as Row[]) local.set(rowKey(table, l), l);
          for (const { key, data } of rows) {
            const mine = local.get(key);
            const merged = mergeKeepingKey(table, mine, data);
            if (!mine || hashRow(merged) !== hashRow(mine)) {
              await db.table(table).put(merged);
              result.applied++;
            }
            // Si el resultado coincide con lo que ya tiene el servidor, no hay nada que volver a subir.
            if (hashRow(merged) === hashRow(data)) newHashes.push({ rowId: rowId(table, key), hash: hashRow(data) });
          }
        }
      },
    );
    if (newHashes.length) {
      await db.syncState.bulkPut(newHashes);
      for (const h of newHashes) known.set(h.rowId, h.hash);
    }
    const last = page.at(-1)?.updatedAt ?? null;
    const advanced = last !== null && last !== cursor;
    if (last !== null) cursor = last;
    if (page.length < PAGE || !advanced) break;
  }
  await db.settings.put({ key: CURSOR_KEY, value: cursor });

  // 2) Subir lo que cambió en este dispositivo.
  const out: OutgoingRow[] = [];
  const hashes: { rowId: string; hash: string }[] = [];
  for (const table of SYNCED_TABLES) {
    for (const r of (await db.table(table).toArray()) as Row[]) {
      const key = rowKey(table, r);
      const h = hashRow(r);
      if (known.get(rowId(table, key)) === h) continue;
      out.push({ table, key, data: r });
      hashes.push({ rowId: rowId(table, key), hash: h });
    }
  }
  for (let i = 0; i < out.length; i += BATCH) {
    await transport.push(out.slice(i, i + BATCH));
    await db.syncState.bulkPut(hashes.slice(i, i + BATCH));
    result.pushed += Math.min(BATCH, out.length - i);
  }
  await db.settings.put({ key: LAST_KEY, value: Date.now() });
  return result;
}

export async function lastSyncAt(): Promise<number | null> {
  const v = (await db.settings.get(LAST_KEY))?.value;
  return typeof v === 'number' ? v : null;
}

/** Olvida el estado de sincronización de este dispositivo (al salir de la cuenta o borrar datos). Los datos de estudio no se tocan. */
export async function resetSyncState(): Promise<void> {
  await db.syncState.clear();
  await db.settings.bulkDelete([USER_KEY, CURSOR_KEY, LAST_KEY]);
}
