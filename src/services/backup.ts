import { z } from 'zod';
import { course } from '../content/index.ts';
import { db, SCHEMA_VERSION, USER_TABLES, type UserTable } from '../database/db.ts';
import { systemClock } from './clock.ts';
import type { Clock } from '../engines/clock.ts';

export const BACKUP_FORMAT = 'uncle-sam-says-backup';
export const APP_VERSION = '0.1.0';

const row = (key: string) => z.looseObject({ [key]: z.string().min(1) });
const TablesSchema = z.object({
  profiles: z.array(row('id')),
  preferences: z.array(row('profileId')),
  locationProfiles: z.array(row('profileId')),
  userProgress: z.array(
    z.looseObject({ profileId: z.string(), lessonId: z.string(), completedCount: z.number().int().min(0) }),
  ),
  lessonAttempts: z.array(
    z.looseObject({
      id: z.string(),
      lessonId: z.string(),
      position: z.number().int().min(0),
      queue: z.array(z.unknown()),
      exercises: z.array(z.unknown()),
    }),
  ),
  exerciseAttempts: z.array(z.looseObject({ id: z.string(), lessonAttemptId: z.string(), outcome: z.string() })),
  studyDays: z.array(z.looseObject({ localDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) })),
  settings: z.array(row('key')),
  // F2: opcionales para aceptar copias de la versión 1 del esquema.
  xpLedger: z
    .array(z.looseObject({ id: z.string(), idempotencyKey: z.string(), amount: z.number().int() }))
    .default([]),
  coinLedger: z
    .array(
      z.looseObject({
        id: z.string(),
        idempotencyKey: z.string(),
        amount: z.number().int(),
        balanceAfter: z.number().int().min(0),
      }),
    )
    .default([]),
  inventoryLedger: z
    .array(z.looseObject({ id: z.string(), idempotencyKey: z.string(), delta: z.number().int() }))
    .default([]),
  streakProtections: z
    .array(z.looseObject({ localDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), idempotencyKey: z.string() }))
    .default([]),
  chests: z
    .array(
      z.looseObject({
        id: z.string(),
        idempotencyKey: z.string(),
        rarity: z.enum(['common', 'special', 'epic', 'legendary']),
      }),
    )
    .default([]),
  userQuests: z.array(row('id')).default([]),
  userAchievements: z.array(row('id')).default([]),
  // F3
  vocabulary: z.array(z.looseObject({ id: z.string().min(1), word: z.string().min(1) })).default([]),
  // F5
  questionStats: z
    .array(z.looseObject({ questionId: z.string().min(1), appearances: z.number().int().min(0) }))
    .default([]),
  simulations: z.array(z.looseObject({ id: z.string().min(1), at: z.number() })).default([]),
  practiceRuns: z.array(z.looseObject({ id: z.string().min(1), at: z.number() })).default([]),
  // F6
  reports: z.array(z.looseObject({ id: z.string().min(1), kind: z.enum(['general', 'exercise']) })).default([]),
});

const BackupSchema = z.object({
  format: z.literal(BACKUP_FORMAT),
  schemaVersion: z.number().int().min(1),
  appVersion: z.string(),
  contentVersion: z.string(),
  exportedAt: z.number(),
  checksum: z.string().regex(/^[0-9a-f]{64}$/),
  tables: TablesSchema,
});
export type Backup = z.infer<typeof BackupSchema>;

async function sha256(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Copia completa de los datos del usuario (S51, S53). */
export async function exportBackup(clock: Clock = systemClock): Promise<Backup> {
  const tables = {} as Record<UserTable, unknown[]>;
  for (const name of USER_TABLES) tables[name] = await db.table(name).toArray();
  return {
    format: BACKUP_FORMAT,
    schemaVersion: SCHEMA_VERSION,
    appVersion: APP_VERSION,
    contentVersion: course.contentVersion,
    exportedAt: clock.now(),
    checksum: await sha256(JSON.stringify(tables)),
    tables: tables as Backup['tables'],
  };
}

export type ImportResult =
  { ok: true } | { ok: false; reason: 'invalid_json' | 'invalid_format' | 'checksum' | 'newer_schema' };

/**
 * Valida todo en memoria antes de tocar la base de datos. Si algo falla, no cambia nada (S51).
 */
export async function importBackup(text: string): Promise<ImportResult> {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'invalid_json' };
  }
  const parsed = BackupSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, reason: 'invalid_format' };
  const backup = parsed.data;
  if (backup.schemaVersion > SCHEMA_VERSION) return { ok: false, reason: 'newer_schema' };
  const rawTables = (raw as { tables: unknown }).tables;
  if ((await sha256(JSON.stringify(rawTables))) !== backup.checksum) return { ok: false, reason: 'checksum' };
  await db.transaction(
    'rw',
    USER_TABLES.map((n) => db.table(n)),
    async () => {
      for (const name of USER_TABLES) {
        const table = db.table(name);
        await table.clear();
        await table.bulkPut((rawTables as Record<string, unknown[]>)[name] ?? []);
      }
    },
  );
  return { ok: true };
}

/** Borra todo el progreso y el perfil de este dispositivo (S53). */
export async function deleteAllData(): Promise<void> {
  await db.transaction(
    'rw',
    USER_TABLES.map((n) => db.table(n)),
    async () => {
      for (const name of USER_TABLES) await db.table(name).clear();
    },
  );
  // Estado de sincronización de cuentas (F7): vive solo en este dispositivo y no es parte de los datos del usuario.
  await db.syncState.clear();
  try {
    localStorage.removeItem('uss.locale');
  } catch {
    // Sin almacenamiento local: no hay nada que borrar.
  }
}

export function backupFileName(exportedAt: number): string {
  return `uncle-sam-says-backup-${new Date(exportedAt).toISOString().slice(0, 10)}.json`;
}
