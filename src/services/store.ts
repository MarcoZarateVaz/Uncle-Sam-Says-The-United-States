/**
 * Tienda, inventario y avatar guardado (S37, S38). Las compras son movimientos del ledger:
 * una clave de idempotencia por intención hace que una doble pulsación o un reintento tras cerrar la app
 * produzca una sola compra. Sin pagos reales: solo monedas virtuales (ADR-025).
 */
import { gamificationConfig as cfg } from '../config/gamification.ts';
import { db, LOCAL_PROFILE_ID } from '../database/db.ts';
import { localDate, type Clock } from '../engines/clock.ts';
import { levelFromXp } from '../engines/gamification/levels.ts';
import { computeStreak } from '../engines/progress/streak.ts';
import {
  CATALOG,
  CONSUMABLES,
  checkPurchase,
  type CatalogItem,
  type ConsumableItem,
  type PlayerState,
  type PurchaseCheck,
} from '../engines/store/catalog.ts';
import { normalizeAvatar, presetAvatar, sanitizeOwned, type AvatarConfig } from '../engines/store/avatar.ts';
import type { Layer } from '../engines/store/catalog.ts';
import { newId, systemClock, todayLocal } from './clock.ts';
import { REWARD_TABLES, withRewardsLock } from './gamification.ts';
import { coinBalance, protectorStock, streakInputs, totalXp } from './wallet.ts';

export const AVATAR_KEY = 'avatar';

export async function loadPlayerState(clock: Clock = systemClock): Promise<PlayerState> {
  const [coins, xp, stock, achievements, rows, inputs] = await Promise.all([
    coinBalance(),
    totalXp(),
    protectorStock(),
    db.userAchievements.toArray(),
    db.inventoryLedger.toArray(),
    streakInputs(),
  ]);
  const owned = new Set<string>();
  for (const r of rows) if (r.itemId !== 'protector' && r.delta > 0) owned.add(r.itemId);
  return {
    coins,
    level: levelFromXp(xp, cfg.levels).level,
    achievements: new Set(achievements.map((a) => a.achievementId)),
    longestStreak: computeStreak(inputs.days, todayLocal(clock), inputs.shielded).record,
    owned,
    protectorStock: stock,
  };
}

export type PurchaseResult =
  | { status: 'bought'; itemId: string; price: number; balanceAfter: number }
  | { status: 'duplicate' }
  | { status: 'failed'; check: Extract<PurchaseCheck, { ok: false }> | { ok: false; reason: 'unknown' } };

/**
 * Compra (o reclama, si el precio es 0 y el requisito se cumple) un elemento. `intentId` se genera al abrir la
 * confirmación: repetirlo no cobra otra vez. Todo ocurre en una sola transacción.
 */
export async function purchase(itemId: string, intentId: string, clock: Clock = systemClock): Promise<PurchaseResult> {
  const item: CatalogItem | ConsumableItem | undefined =
    CATALOG.find((i) => i.id === itemId) ?? CONSUMABLES.find((i) => i.id === itemId);
  if (!item) return { status: 'failed', check: { ok: false, reason: 'unknown' } };
  const now = clock.now();
  const day = localDate(now, clock.timeZone());
  const key = `purchase:${intentId}`;
  return withRewardsLock(() =>
    db.transaction(
      'rw',
      REWARD_TABLES.map((t) => db.table(t)),
      async (): Promise<PurchaseResult> => {
        if (await db.inventoryLedger.where('idempotencyKey').equals(key).count()) return { status: 'duplicate' };
        const check = checkPurchase(item, await loadPlayerState(clock));
        if (!check.ok) return { status: 'failed', check };
        if (check.price > 0) {
          await db.coinLedger.add({
            id: newId(),
            idempotencyKey: `${key}:coins`,
            profileId: LOCAL_PROFILE_ID,
            source: 'purchase',
            amount: -check.price,
            reason: 'purchase',
            occurredAt: now,
            localDate: day,
            sourceRef: item.id,
            balanceAfter: check.balanceAfter,
          });
        }
        await db.inventoryLedger.add({
          id: newId(),
          idempotencyKey: key,
          itemId: item.id,
          delta: 1,
          reason: check.price > 0 ? 'purchase' : 'unlock',
          occurredAt: now,
          sourceRef: item.id,
        });
        return { status: 'bought', itemId: item.id, price: check.price, balanceAfter: check.balanceAfter };
      },
    ),
  );
}

/** Avatar guardado: capas elegidas, o el prediseñado del perfil si todavía no se personalizó. */
export async function loadAvatar(player?: PlayerState): Promise<Record<Layer, string>> {
  const saved = (await db.settings.get(AVATAR_KEY))?.value as AvatarConfig | undefined;
  const profile = await db.profiles.get(LOCAL_PROFILE_ID);
  const base = saved ? normalizeAvatar(saved) : presetAvatar(profile?.avatarId ?? 'avatar.1');
  return sanitizeOwned(base, player ?? (await loadPlayerState()));
}

/** Guarda solo lo que la persona posee (S37): nunca persiste un elemento bloqueado. */
export async function saveAvatar(config: AvatarConfig): Promise<Record<Layer, string>> {
  const clean = sanitizeOwned(config, await loadPlayerState());
  await db.settings.put({ key: AVATAR_KEY, value: clean });
  return clean;
}

export async function resetAvatar(): Promise<Record<Layer, string>> {
  await db.settings.delete(AVATAR_KEY);
  return loadAvatar();
}

/** Adquisiciones en orden cronológico inverso, para el historial del inventario (S38). */
export async function acquisitions() {
  const rows = await db.inventoryLedger.toArray();
  return rows.filter((r) => r.delta > 0).sort((a, b) => b.occurredAt - a.occurredAt);
}
