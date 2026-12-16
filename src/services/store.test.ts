import { beforeEach, describe, expect, it } from 'vitest';
import { db, LOCAL_PROFILE_ID } from '../database/db.ts';
import type { Clock } from '../engines/clock.ts';
import { deleteAllData } from './backup.ts';
import { coinBalance, protectorStock } from './wallet.ts';
import { acquisitions, loadAvatar, loadPlayerState, purchase, resetAvatar, saveAvatar } from './store.ts';

let t = Date.UTC(2026, 11, 14, 18);
const clock: Clock = { now: () => (t += 1000), timeZone: () => 'America/Los_Angeles' };

async function giveCoins(amount: number, key = `grant:${amount}:${t}`) {
  const balance = await coinBalance();
  await db.coinLedger.add({
    id: key,
    idempotencyKey: key,
    profileId: LOCAL_PROFILE_ID,
    source: 'bonus',
    amount,
    reason: 'test',
    occurredAt: 1,
    localDate: '2026-12-14',
    sourceRef: 'test',
    balanceAfter: balance + amount,
  });
}

beforeEach(async () => {
  await deleteAllData();
});

describe('compras persistentes (S38)', () => {
  it('compra descuenta monedas, entrega el objeto y deja constancia', async () => {
    await giveCoins(100);
    const r = await purchase('hat.cap', 'intent-1', clock);
    expect(r).toMatchObject({ status: 'bought', price: 40, balanceAfter: 60 });
    expect(await coinBalance()).toBe(60);
    expect((await loadPlayerState(clock)).owned.has('hat.cap')).toBe(true);
    expect((await acquisitions())[0]).toMatchObject({ itemId: 'hat.cap', reason: 'purchase' });
  });

  it('doble pulsación o reintento con la misma intención: una sola compra', async () => {
    await giveCoins(100);
    const [a, b] = await Promise.all([purchase('hat.cap', 'same', clock), purchase('hat.cap', 'same', clock)]);
    expect([a.status, b.status].sort()).toEqual(['bought', 'duplicate']);
    expect(await purchase('hat.cap', 'same', clock)).toEqual({ status: 'duplicate' });
    expect(await coinBalance()).toBe(60);
    expect(await db.inventoryLedger.count()).toBe(1);
  });

  it('otra intención sobre un objeto ya poseído no cobra de nuevo', async () => {
    await giveCoins(200);
    await purchase('hat.cap', 'i1', clock);
    const r = await purchase('hat.cap', 'i2', clock);
    expect(r).toMatchObject({ status: 'failed', check: { reason: 'owned' } });
    expect(await coinBalance()).toBe(160);
  });

  it('sin saldo suficiente no se cobra ni se entrega y se explica cuánto falta', async () => {
    await giveCoins(10);
    const r = await purchase('hat.cap', 'i1', clock);
    expect(r).toMatchObject({ status: 'failed', check: { reason: 'coins', short: 30 } });
    expect(await coinBalance()).toBe(10);
    expect(await db.inventoryLedger.count()).toBe(0);
  });

  it('el saldo nunca queda negativo', async () => {
    await giveCoins(40);
    await purchase('hat.cap', 'a', clock);
    await purchase('hat.civic', 'b', clock);
    expect(await coinBalance()).toBe(0);
  });

  it('los desbloqueos sin precio se reclaman una vez cuando se cumple el requisito', async () => {
    expect(await purchase('hat.tophat', 'u', clock)).toMatchObject({
      status: 'failed',
      check: { reason: 'requirement' },
    });
    await db.xpLedger.add({
      id: 'x',
      idempotencyKey: 'x',
      profileId: LOCAL_PROFILE_ID,
      source: 'bonus',
      amount: 100000,
      reason: 't',
      occurredAt: 1,
      localDate: '2026-12-14',
      sourceRef: 'x',
    });
    expect(await purchase('hat.tophat', 'u2', clock)).toMatchObject({ status: 'bought', price: 0 });
    expect((await acquisitions())[0]).toMatchObject({ reason: 'unlock' });
  });

  it('protector: consumible, entra en las existencias y respeta el máximo', async () => {
    await giveCoins(200);
    expect((await purchase('protector', 'p1', clock)).status).toBe('bought');
    expect((await purchase('protector', 'p2', clock)).status).toBe('bought');
    expect(await protectorStock()).toBe(2);
    expect(await purchase('protector', 'p3', clock)).toMatchObject({ status: 'failed', check: { reason: 'max' } });
    expect(await coinBalance()).toBe(120);
  });

  it('elemento desconocido falla sin tocar nada', async () => {
    expect(await purchase('nada', 'z', clock)).toMatchObject({ status: 'failed' });
  });
});

describe('avatar guardado (S37)', () => {
  it('sin personalizar usa el prediseñado del perfil', async () => {
    await db.profiles.put({ id: LOCAL_PROFILE_ID, avatarId: 'avatar.4' } as never);
    expect((await loadAvatar()).hair).toBe('hair.afro');
  });
  it('guarda lo poseído, descarta lo bloqueado y sobrevive a la recarga', async () => {
    await giveCoins(100);
    await purchase('hat.cap', 'i', clock);
    const saved = await saveAvatar({ hat: 'hat.cap', glasses: 'glasses.sun', hair: 'hair.curly' });
    expect(saved).toMatchObject({ hat: 'hat.cap', glasses: 'glasses.none', hair: 'hair.curly' });
    expect(await loadAvatar()).toMatchObject({ hat: 'hat.cap', hair: 'hair.curly' });
  });
  it('restablecer vuelve al prediseñado', async () => {
    await saveAvatar({ hair: 'hair.curly' });
    await resetAvatar();
    expect((await loadAvatar()).hair).not.toBe('hair.curly');
  });
});
