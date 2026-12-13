import type { ChestRarity, GamificationConfig } from './types.ts';
import { createRandom } from '../random.ts';

export interface ChestContents {
  coins: number;
  protector: boolean;
}

/**
 * Contenido de un cofre: fijado por su clave al concederse, no al abrirlo (S34). Reabrir o recargar
 * da lo mismo; nunca se compra ni se paga, y nada de su interior es necesario para estudiar.
 */
export function chestContents(key: string, rarity: ChestRarity, cfg: GamificationConfig): ChestContents {
  const spec = cfg.chests[rarity];
  const rnd = createRandom(`chest:${key}`);
  const [min, max] = spec.coins;
  return { coins: min + rnd.int(max - min + 1), protector: rnd.next() < spec.protectorChance };
}

/** Vista previa honesta: rango de monedas y probabilidad de protector (S34). */
export function chestPreview(rarity: ChestRarity, cfg: GamificationConfig) {
  const spec = cfg.chests[rarity];
  return { minCoins: spec.coins[0], maxCoins: spec.coins[1], protectorChance: spec.protectorChance };
}
