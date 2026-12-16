/**
 * Catálogo de la tienda y del avatar (S37, S38): datos en catalog.json, reglas puras aquí.
 * Sin reloj ni base de datos: el estado del jugador llega por parámetro.
 */
import data from '../../content/catalog.json';
import type { ChestRarity } from '../../config/gamification.ts';

export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic';
export type Unlock =
  | { type: 'free' }
  | { type: 'coins' }
  | { type: 'level'; level: number }
  | { type: 'achievement'; achievementId: string }
  | { type: 'streak'; days: number };

export const STORE_CATEGORIES = [
  'clothing',
  'accessories',
  'avatars',
  'backgrounds',
  'animations',
  'protectors',
  'boosters',
  'special',
] as const;
export type StoreCategory = (typeof STORE_CATEGORIES)[number];

/** Las 15 capas personalizables del avatar (S37) más el efecto de celebración, que va aparte. */
export const AVATAR_LAYERS = [
  'face',
  'skin',
  'hair',
  'hairColor',
  'eyes',
  'brows',
  'nose',
  'mouth',
  'beard',
  'glasses',
  'hat',
  'clothing',
  'accessory',
  'background',
  'expression',
] as const;
export type AvatarLayer = (typeof AVATAR_LAYERS)[number];
export type Layer = AvatarLayer | 'celebration';

/** Capas que pueden quedar vacías: tienen un elemento «none». */
export const OPTIONAL_LAYERS: readonly Layer[] = ['beard', 'glasses', 'hat', 'accessory', 'celebration'];

export interface CatalogItem {
  id: string;
  category: StoreCategory;
  layer: Layer;
  /** Parámetro de dibujo: el mismo SVG paramétrico sirve a todas las combinaciones (sin imagen por combinación). */
  value: string;
  /** Orden de capa de dibujo (menor = más al fondo). */
  order: number;
  rarity: Rarity;
  unlock: Unlock;
  price?: number;
  /** Elementos que no pueden llevarse a la vez; equipar uno quita el otro. */
  conflicts?: readonly string[];
}

export interface ConsumableItem {
  id: string;
  category: StoreCategory;
  consumable: true;
  rarity: Rarity;
  unlock: Unlock;
  price: number;
  max: number;
}

export const CATALOG = data.items as unknown as readonly CatalogItem[];
export const CONSUMABLES = data.consumables as unknown as readonly ConsumableItem[];
export const byId = (id: string): CatalogItem | undefined => CATALOG.find((i) => i.id === id);
export const itemsInLayer = (layer: Layer): CatalogItem[] => CATALOG.filter((i) => i.layer === layer);

/** Elemento por defecto de cada capa: el primero gratuito (o «none»). */
export function defaultItem(layer: Layer): CatalogItem {
  const list = itemsInLayer(layer);
  const found =
    list.find((i) => i.value === 'none' && i.unlock.type === 'free') ?? list.find((i) => i.unlock.type === 'free');
  if (!found) throw new Error(`La capa ${layer} no tiene un elemento gratuito`);
  return found;
}

/** Elemento por id; si el catálogo cambió y el id ya no existe, el de por defecto de la capa pedida. */
export function getItem(id: string, layer: Layer = 'face'): CatalogItem {
  return byId(id) ?? defaultItem(layer);
}

export const isFree = (i: { unlock: Unlock }) => i.unlock.type === 'free';

export interface PlayerState {
  coins: number;
  level: number;
  /** Medallas ganadas (cualquier nivel). */
  achievements: ReadonlySet<string>;
  longestStreak: number;
  /** Elementos ya poseídos por compra o reclamo (los gratuitos se poseen siempre). */
  owned: ReadonlySet<string>;
  protectorStock: number;
}

export type Missing =
  { type: 'level'; level: number } | { type: 'achievement'; achievementId: string } | { type: 'streak'; days: number };

export function missingRequirement(item: { unlock: Unlock }, p: PlayerState): Missing | null {
  const u = item.unlock;
  if (u.type === 'level' && p.level < u.level) return u;
  if (u.type === 'achievement' && !p.achievements.has(u.achievementId)) return u;
  if (u.type === 'streak' && p.longestStreak < u.days) return u;
  return null;
}

export const isOwned = (item: { id: string; unlock: Unlock }, p: PlayerState): boolean =>
  isFree(item) || p.owned.has(item.id);

export type PurchaseCheck =
  | { ok: true; price: number; balanceAfter: number }
  | { ok: false; reason: 'owned' | 'requirement' | 'coins' | 'max'; missing?: Missing; short?: number };

/** Valida saldo, propiedad y requisitos antes de cobrar (S38-R02). No duplica lo no acumulable. */
export function checkPurchase(item: CatalogItem | ConsumableItem, p: PlayerState): PurchaseCheck {
  const consumable = 'consumable' in item;
  if (consumable) {
    if (p.protectorStock >= item.max) return { ok: false, reason: 'max' };
  } else if (isOwned(item, p)) {
    return { ok: false, reason: 'owned' };
  }
  const missing = missingRequirement(item, p);
  if (missing) return { ok: false, reason: 'requirement', missing };
  const price = item.price ?? 0;
  if (p.coins < price) return { ok: false, reason: 'coins', short: price - p.coins };
  return { ok: true, price, balanceAfter: p.coins - price };
}

export const RARITY_ORDER: readonly Rarity[] = ['common', 'uncommon', 'rare', 'epic'];
export type { ChestRarity };
