/**
 * Unión de datos entre dispositivos (ADR-031). Funciones puras: sin base de datos ni red.
 *
 * Principio: nunca se pierde progreso ni se duplica un premio. Los ledgers se unen por su clave de idempotencia,
 * el progreso toma el máximo y el resto elige la fila más reciente. Preferencias y ajustes de este dispositivo
 * (voz, sonido, tema…) NO se sincronizan; los reportes tampoco.
 */

export const SYNCED_TABLES = [
  'profiles',
  'locationProfiles',
  'userProgress',
  'lessonAttempts',
  'exerciseAttempts',
  'studyDays',
  'xpLedger',
  'coinLedger',
  'inventoryLedger',
  'streakProtections',
  'chests',
  'userQuests',
  'userAchievements',
  'vocabulary',
  'questionStats',
  'simulations',
  'practiceRuns',
] as const;
export type SyncedTable = (typeof SYNCED_TABLES)[number];

export type Row = Record<string, unknown>;

const str = (v: unknown) => (typeof v === 'string' ? v : String(v ?? ''));
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);

/** Clave semántica de la fila: la misma en todos los dispositivos para el mismo hecho. */
export function rowKey(table: SyncedTable, r: Row): string {
  switch (table) {
    case 'profiles':
    case 'lessonAttempts':
    case 'exerciseAttempts':
    case 'simulations':
    case 'practiceRuns':
    case 'vocabulary':
      return str(r.id);
    case 'locationProfiles':
      return str(r.profileId);
    case 'userProgress':
      return `${str(r.profileId)}|${str(r.lessonId)}`;
    case 'studyDays':
    case 'streakProtections':
      return str(r.localDate);
    case 'xpLedger':
    case 'coinLedger':
    case 'inventoryLedger':
    case 'chests':
      return str(r.idempotencyKey);
    case 'userQuests':
      return `${str(r.questId)}|${str(r.periodKey)}`;
    case 'userAchievements':
      return `${str(r.achievementId)}|${num(r.tier)}`;
    case 'questionStats':
      return str(r.questionId);
  }
}

/** Campos que forman la clave primaria local de cada tabla: se conservan los de la fila local al fusionar. */
export const PRIMARY_FIELDS: Record<SyncedTable, string[]> = {
  profiles: ['id'],
  locationProfiles: ['profileId'],
  userProgress: ['profileId', 'lessonId'],
  lessonAttempts: ['id'],
  exerciseAttempts: ['id'],
  studyDays: ['localDate'],
  xpLedger: ['id'],
  coinLedger: ['id'],
  inventoryLedger: ['id'],
  streakProtections: ['localDate'],
  chests: ['id'],
  userQuests: ['id'],
  userAchievements: ['id'],
  vocabulary: ['id'],
  questionStats: ['questionId'],
  simulations: ['id'],
  practiceRuns: ['id'],
};

/** Texto estable (claves ordenadas) para comparar filas y calcular huellas. */
export function stableStringify(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stableStringify).join(',')}]`;
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    return `{${Object.keys(o)
      .filter((k) => o[k] !== undefined)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stableStringify(o[k])}`)
      .join(',')}}`;
  }
  return JSON.stringify(v) ?? 'null';
}

/** Huella de 53 bits (cyrb53): detecta cambios locales sin guardar la fila entera. */
export function hashRow(r: unknown): string {
  const s = stableStringify(r);
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const ch = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

const later = (a: unknown, b: unknown) => num(b) > num(a);

/**
 * Devuelve la fila resultante de unir la local con la remota. Si no hay fila local, es la remota.
 * La clave primaria local nunca cambia (el llamador la reaplica con `PRIMARY_FIELDS`).
 */
export function mergeRow(table: SyncedTable, local: Row | undefined, remote: Row): Row {
  if (!local) return remote;
  switch (table) {
    // Hechos inmutables: la misma clave semántica es el mismo hecho. Se conserva el local.
    case 'xpLedger':
    case 'coinLedger':
    case 'inventoryLedger':
    case 'streakProtections':
    case 'userQuests':
    case 'exerciseAttempts':
    case 'simulations':
    case 'practiceRuns':
      return local;
    case 'userAchievements':
      return later(local.earnedAt, remote.earnedAt) ? local : { ...local, earnedAt: remote.earnedAt };
    case 'chests': {
      // Un cofre abierto en cualquier dispositivo queda abierto.
      const lo = local.openedAt as number | null;
      const ro = remote.openedAt as number | null;
      if (lo != null && (ro == null || lo <= ro)) return local;
      if (ro != null) return { ...local, openedAt: ro };
      return local;
    }
    case 'lessonAttempts': {
      const lDone = local.completedAt != null;
      const rDone = remote.completedAt != null;
      if (lDone !== rDone) return lDone ? local : remote;
      return num(remote.position) > num(local.position) ? remote : local;
    }
    case 'userProgress': {
      const newer = later(local.lastCompletedAt, remote.lastCompletedAt) ? remote : local;
      return {
        ...newer,
        status: local.status === 'completed' || remote.status === 'completed' ? 'completed' : 'in_progress',
        completedCount: Math.max(num(local.completedCount), num(remote.completedCount)),
        bestAccuracy: Math.max(num(local.bestAccuracy), num(remote.bestAccuracy)),
      };
    }
    case 'studyDays':
      return {
        ...local,
        lessonsCompleted: Math.max(num(local.lessonsCompleted), num(remote.lessonsCompleted)),
        exercisesAnswered: Math.max(num(local.exercisesAnswered), num(remote.exercisesAnswered)),
      };
    case 'questionStats':
      return later(local.lastSeenAt, remote.lastSeenAt) ? remote : local;
    case 'vocabulary': {
      const l = num(local.lastPracticedAt ?? local.savedAt);
      const r = num(remote.lastPracticedAt ?? remote.savedAt);
      return r > l ? remote : local;
    }
    case 'profiles':
    case 'locationProfiles':
      return later(local.updatedAt, remote.updatedAt) ? remote : local;
  }
}

/** Fila resultante conservando la clave primaria local. */
export function mergeKeepingKey(table: SyncedTable, local: Row | undefined, remote: Row): Row {
  const merged = mergeRow(table, local, remote);
  if (!local) return merged;
  const out: Row = { ...merged };
  for (const f of PRIMARY_FIELDS[table]) out[f] = local[f];
  return out;
}
