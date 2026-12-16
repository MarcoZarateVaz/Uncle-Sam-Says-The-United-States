import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { AvatarLayers } from '../../components/AvatarLayers.tsx';
import { IconCoin, IconLock, IconShield } from '../../components/Icons.tsx';
import {
  STORE_CATEGORIES,
  type CatalogItem,
  type ConsumableItem,
  type Layer,
  type Missing,
  type StoreCategory,
} from '../../engines/store/catalog.ts';
import type { AvatarLook } from '../../components/AvatarLayers.tsx';

export type AnyItem = CatalogItem | ConsumableItem;
export const isConsumable = (i: AnyItem): i is ConsumableItem => 'consumable' in i;

export function itemName(t: TFunction, i: AnyItem): string {
  return isConsumable(i) ? t(`store.consumable.${i.id}.name`) : t(`store.values.${i.value}`);
}

export function itemDescription(t: TFunction, i: AnyItem): string {
  return isConsumable(i)
    ? t(`store.consumable.${i.id}.desc`, { max: i.max })
    : t('store.itemDesc', { layer: t(`store.layers.${i.layer}`) });
}

export function missingText(t: TFunction, m: Missing): string {
  if (m.type === 'level') return t('store.requirement.level', { level: m.level });
  if (m.type === 'streak') return t('store.requirement.streak', { count: m.days });
  return t('store.requirement.achievement', { name: t(`medal.${m.achievementId}`) });
}

/** Vista previa del elemento puesto sobre el avatar actual (sin generar una imagen por combinación). */
export function ItemThumb({ item, look, size = 56 }: { item: AnyItem; look: AvatarLook; size?: number }) {
  if (isConsumable(item)) {
    return (
      <span className="thumb thumb--icon" style={{ width: size, height: size }} aria-hidden="true">
        <IconShield size={size * 0.55} />
      </span>
    );
  }
  const layer: Layer = item.layer;
  return <AvatarLayers look={{ ...look, [layer]: item.id }} size={size} />;
}

export function Price({ price }: { price: number }) {
  const { t } = useTranslation();
  return (
    <span className="price">
      <IconCoin size={18} />
      <span>{t('store.price', { count: price })}</span>
    </span>
  );
}

export function RarityBadge({ rarity }: { rarity: string }) {
  const { t } = useTranslation();
  return (
    <span className="badge" data-rarity={rarity}>
      {t(`store.rarity.${rarity}`)}
    </span>
  );
}

export function LockedTag() {
  const { t } = useTranslation();
  return (
    <span className="badge">
      <IconLock size={14} /> {t('store.locked')}
    </span>
  );
}

/** Filtro por categoría accesible: botones con estado, sin depender del color. */
export function CategoryChips({
  value,
  onChange,
  categories = STORE_CATEGORIES,
  labelKey = 'store.categories',
}: {
  value: StoreCategory | 'all';
  onChange: (c: StoreCategory | 'all') => void;
  categories?: readonly StoreCategory[];
  labelKey?: string;
}) {
  const { t } = useTranslation();
  return (
    <div className="chips" role="group" aria-label={t('store.categoriesLabel')}>
      {(['all', ...categories] as const).map((c) => (
        <button
          key={c}
          type="button"
          className="chip"
          data-active={value === c}
          aria-pressed={value === c}
          onClick={() => onChange(c)}
        >
          {c === 'all' ? t('store.all') : t(`${labelKey}.${c}`)}
        </button>
      ))}
    </div>
  );
}
