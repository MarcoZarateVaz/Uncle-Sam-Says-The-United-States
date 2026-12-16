/**
 * Avatar por capas (S37): una configuración es un elemento por capa. Puro y serializable.
 */
import {
  AVATAR_LAYERS,
  OPTIONAL_LAYERS,
  byId,
  defaultItem,
  type CatalogItem,
  type Layer,
  type PlayerState,
  isOwned,
} from './catalog.ts';

export type AvatarConfig = Partial<Record<Layer, string>>;
export const ALL_LAYERS: readonly Layer[] = [...AVATAR_LAYERS, 'celebration'];

export function defaultAvatar(): Record<Layer, string> {
  return Object.fromEntries(ALL_LAYERS.map((l) => [l, defaultItem(l).id])) as Record<Layer, string>;
}

/** Completa lo que falte y descarta ids desconocidos o de otra capa (copias antiguas, catálogos que cambian). */
export function normalizeAvatar(config: AvatarConfig | null | undefined): Record<Layer, string> {
  const base = defaultAvatar();
  for (const layer of ALL_LAYERS) {
    const id = config?.[layer];
    const item = id ? byId(id) : undefined;
    if (item && item.layer === layer) base[layer] = item.id;
  }
  return base;
}

/** Seis avatares prediseñados de la bienvenida (S16) expresados como capas. */
const PRESETS: readonly Partial<Record<Layer, string>>[] = [
  { skin: 'skin.tone1', hairColor: 'hairColor.black', hair: 'hair.short', clothing: 'clothing.tee' },
  { skin: 'skin.tone3', hairColor: 'hairColor.brown', hair: 'hair.long', clothing: 'clothing.hoodie' },
  { skin: 'skin.tone4', hairColor: 'hairColor.black', hair: 'hair.bun', clothing: 'clothing.sweater' },
  { skin: 'skin.tone6', hairColor: 'hairColor.black', hair: 'hair.afro', clothing: 'clothing.tee' },
  { skin: 'skin.tone3', hairColor: 'hairColor.gray', hair: 'hair.short', clothing: 'clothing.sweater' },
  { skin: 'skin.tone5', hairColor: 'hairColor.auburn', hair: 'hair.curly', clothing: 'clothing.dress' },
];

export function presetAvatar(presetId: string): Record<Layer, string> {
  const n = Math.max(0, Number(presetId.split('.')[1] ?? 1) - 1) % PRESETS.length;
  return normalizeAvatar(PRESETS[n]);
}

export interface EquipResult {
  config: Record<Layer, string>;
  /** Elementos que se quitaron por incompatibilidad. */
  displaced: string[];
}

/** Equipa un elemento poseído; lo incompatible vuelve a su valor por defecto. */
export function equip(config: AvatarConfig, item: CatalogItem, player: PlayerState): EquipResult | null {
  if (!isOwned(item, player)) return null;
  const next = normalizeAvatar(config);
  const displaced: string[] = [];
  const conflicts = (a: string, b: string) => byId(a)?.conflicts?.includes(b) || byId(b)?.conflicts?.includes(a);
  next[item.layer] = item.id;
  for (const layer of ALL_LAYERS) {
    if (layer === item.layer) continue;
    const other = next[layer];
    if (conflicts(item.id, other) && other !== defaultItem(layer).id) {
      displaced.push(other);
      next[layer] = defaultItem(layer).id;
    }
  }
  return { config: next, displaced };
}

/** Quita lo equipado en una capa. Las capas obligatorias vuelven a su valor por defecto. */
export function unequip(config: AvatarConfig, layer: Layer): Record<Layer, string> {
  const next = normalizeAvatar(config);
  next[layer] = defaultItem(layer).id;
  return next;
}

export const canEmpty = (layer: Layer) => OPTIONAL_LAYERS.includes(layer);

/** Lo que la persona lleva puesto pero no posee (p. ej., tras restaurar una copia): vuelve al valor por defecto. */
export function sanitizeOwned(config: AvatarConfig, player: PlayerState): Record<Layer, string> {
  const next = normalizeAvatar(config);
  for (const layer of ALL_LAYERS) {
    const item = byId(next[layer]);
    if (!item || !isOwned(item, player)) next[layer] = defaultItem(layer).id;
  }
  return next;
}

/** Valor de dibujo de una capa. */
export const valueOf = (config: Record<Layer, string>, layer: Layer): string => byId(config[layer])?.value ?? 'none';

/** Rotación de opciones de una capa (S37): siguiente o anterior, circular. */
export function rotate(config: AvatarConfig, layer: Layer, items: readonly CatalogItem[], dir: 1 | -1): string {
  const cur = normalizeAvatar(config)[layer];
  const i = Math.max(
    0,
    items.findIndex((x) => x.id === cur),
  );
  return items[(i + dir + items.length) % items.length]?.id ?? cur;
}
