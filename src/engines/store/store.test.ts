import { describe, expect, it } from 'vitest';
import {
  ALL_LAYERS,
  defaultAvatar,
  equip,
  normalizeAvatar,
  presetAvatar,
  rotate,
  sanitizeOwned,
  unequip,
} from './avatar.ts';
import {
  AVATAR_LAYERS,
  CATALOG,
  CONSUMABLES,
  STORE_CATEGORIES,
  byId,
  checkPurchase,
  itemsInLayer,
  type PlayerState,
} from './catalog.ts';

const player = (over: Partial<PlayerState> = {}): PlayerState => ({
  coins: 100,
  level: 1,
  achievements: new Set(),
  longestStreak: 0,
  owned: new Set(),
  protectorStock: 0,
  ...over,
});

describe('catálogo (S37, S38)', () => {
  it('cubre las 15 capas con elementos libres y ids únicos', () => {
    expect(AVATAR_LAYERS).toHaveLength(15);
    for (const l of ALL_LAYERS) expect(itemsInLayer(l).some((i) => i.unlock.type === 'free')).toBe(true);
    expect(new Set(CATALOG.map((i) => i.id)).size).toBe(CATALOG.length);
  });
  it('cada elemento declara id, categoría, recurso, orden, rareza y desbloqueo', () => {
    for (const i of CATALOG) {
      expect(STORE_CATEGORIES).toContain(i.category);
      expect(i.value).toBeTruthy();
      expect(typeof i.order).toBe('number');
      expect(i.rarity).toBeTruthy();
      expect(i.unlock.type).toBeTruthy();
      if (i.unlock.type === 'coins') expect(i.price).toBeGreaterThan(0);
    }
  });
  it('representación inclusiva: 6 tonos de piel, varios peinados y tocados gratuitos', () => {
    expect(itemsInLayer('skin').filter((i) => i.unlock.type === 'free')).toHaveLength(6);
    const hats = itemsInLayer('hat')
      .filter((i) => i.unlock.type === 'free')
      .map((i) => i.value);
    expect(hats).toEqual(expect.arrayContaining(['headscarf', 'turban', 'kippah']));
    expect(itemsInLayer('accessory').some((i) => i.value === 'hearing')).toBe(true);
    expect(itemsInLayer('hair').filter((i) => i.unlock.type === 'free').length).toBeGreaterThanOrEqual(6);
  });
  it('lo esencial para el aprendizaje nunca está bloqueado: toda capa tiene opciones gratuitas', () => {
    expect(CONSUMABLES.map((c) => c.id)).toContain('protector');
  });
});

describe('compra (S38-R02)', () => {
  const cap = byId('hat.cap')!;
  it('valida saldo, propiedad y requisitos', () => {
    expect(checkPurchase(cap, player())).toMatchObject({ ok: true, price: 40, balanceAfter: 60 });
    expect(checkPurchase(cap, player({ coins: 10 }))).toMatchObject({ ok: false, reason: 'coins', short: 30 });
    expect(checkPurchase(cap, player({ owned: new Set(['hat.cap']) }))).toMatchObject({ ok: false, reason: 'owned' });
    expect(checkPurchase(byId('hat.tophat')!, player())).toMatchObject({ ok: false, reason: 'requirement' });
    expect(checkPurchase(byId('hat.tophat')!, player({ level: 20 }))).toMatchObject({ ok: true, price: 0 });
    expect(checkPurchase(byId('hat.graduation')!, player({ achievements: new Set(['first-steps']) })).ok).toBe(true);
    expect(checkPurchase(byId('background.flag')!, player({ longestStreak: 7 })).ok).toBe(true);
  });
  it('no duplica lo no acumulable ni supera el máximo de protectores', () => {
    expect(checkPurchase(byId('skin.tone1')!, player())).toMatchObject({ ok: false, reason: 'owned' });
    const protector = CONSUMABLES[0]!;
    expect(checkPurchase(protector, player({ protectorStock: 1 })).ok).toBe(true);
    expect(checkPurchase(protector, player({ protectorStock: 2 }))).toMatchObject({ ok: false, reason: 'max' });
  });
});

describe('avatar por capas (S37)', () => {
  it('normaliza ids desconocidos y completa las capas', () => {
    const n = normalizeAvatar({ hat: 'nope', hair: 'hair.curly', skin: 'hair.curly' });
    expect(n.hair).toBe('hair.curly');
    expect(n.skin).toBe(defaultAvatar().skin);
    expect(Object.keys(n)).toHaveLength(ALL_LAYERS.length);
  });
  it('los seis prediseñados son válidos y distintos', () => {
    const looks = [1, 2, 3, 4, 5, 6].map((n) => JSON.stringify(presetAvatar(`avatar.${n}`)));
    expect(new Set(looks).size).toBe(6);
  });
  it('equipar exige poseer el elemento', () => {
    expect(equip({}, byId('hat.cap')!, player())).toBeNull();
    const r = equip({}, byId('hat.cap')!, player({ owned: new Set(['hat.cap']) }))!;
    expect(r.config.hat).toBe('hat.cap');
  });
  it('lo incompatible se quita y se avisa', () => {
    const p = player({ owned: new Set(['hair.mohawk', 'hat.cap']) });
    const withCap = equip({}, byId('hat.cap')!, p)!.config;
    const r = equip(withCap, byId('hair.mohawk')!, p)!;
    expect(r.displaced).toEqual(['hat.cap']);
    expect(r.config.hat).toBe('hat.none');
  });
  it('desequipar una capa opcional la vacía; una obligatoria vuelve a su valor por defecto', () => {
    const p = player({ owned: new Set(['hat.cap']) });
    const w = equip({}, byId('hat.cap')!, p)!.config;
    expect(unequip(w, 'hat').hat).toBe('hat.none');
    expect(unequip({ hair: 'hair.curly' }, 'hair').hair).toBe(defaultAvatar().hair);
  });
  it('lo no poseído (copia restaurada) vuelve al valor por defecto al guardar', () => {
    expect(sanitizeOwned({ hat: 'hat.cap' }, player()).hat).toBe('hat.none');
  });
  it('rotación circular de opciones', () => {
    const list = itemsInLayer('face');
    expect(rotate({ face: list.at(-1)!.id }, 'face', list, 1)).toBe(list[0]!.id);
    expect(rotate({ face: list[0]!.id }, 'face', list, -1)).toBe(list.at(-1)!.id);
  });
});
