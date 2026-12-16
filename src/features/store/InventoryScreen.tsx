import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useLiveQuery } from 'dexie-react-hooks';
import { useAvatarLook, usePlayerState } from '../../app/data.ts';
import { AvatarLayers } from '../../components/AvatarLayers.tsx';
import { Eagle } from '../../components/Eagle.tsx';
import { db } from '../../database/db.ts';
import { equip, unequip } from '../../engines/store/avatar.ts';
import { CATALOG, getItem, isOwned, missingRequirement, type StoreCategory } from '../../engines/store/catalog.ts';
import { saveAvatar, acquisitions } from '../../services/store.ts';
import { CategoryChips, ItemThumb, LockedTag, RarityBadge, itemName, missingText } from './shared.tsx';

type Show = 'acquired' | 'owned' | 'locked' | 'all';

/** Inventario propio (S38): consultar, filtrar, equipar, quitar, ver bloqueados y adquisiciones. */
export function InventoryScreen() {
  const { t, i18n } = useTranslation();
  const player = usePlayerState();
  const look = useAvatarLook();
  const [cat, setCat] = useState<StoreCategory | 'all'>('all');
  const [show, setShow] = useState<Show>('acquired');
  const [notice, setNotice] = useState<string | null>(null);
  const history = useLiveQuery(async () => {
    await db.inventoryLedger.count();
    return acquisitions();
  }, []);
  const items = useMemo(
    () =>
      CATALOG.filter((i) => cat === 'all' || i.category === cat).filter((i) => {
        if (!player) return false;
        const own = isOwned(i, player);
        if (show === 'acquired') return player.owned.has(i.id);
        return show === 'all' || (show === 'owned' ? own : !own);
      }),
    [cat, show, player],
  );
  if (!player || !look) return <p className="muted">{t('app.loading')}</p>;
  const ownedCount = player.owned.size;
  const toggle = async (id: string) => {
    const item = getItem(id);
    const worn = look[item.layer] === item.id;
    if (worn) {
      await saveAvatar(unequip(look, item.layer));
      setNotice(null);
      return;
    }
    const r = equip(look, item, player);
    if (!r) return;
    await saveAvatar(r.config);
    setNotice(
      r.displaced.length
        ? t('inventory.displaced', { names: r.displaced.map((d) => itemName(t, getItem(d))).join(', ') })
        : null,
    );
  };
  return (
    <div className="stack inventory">
      <h1>{t('profile.inventory')}</h1>
      <div className="card row inventory__me">
        <AvatarLayers look={look} size={96} title={t('inventory.myAvatar')} />
        <div className="stack stack--tight">
          <p>{t('inventory.count', { count: ownedCount })}</p>
          <p className="note">{t('inventory.protectors', { count: player.protectorStock })}</p>
          <Link className="btn btn--ghost" to="/avatar">
            {t('inventory.editAvatar')}
          </Link>
        </div>
      </div>
      <CategoryChips
        value={cat}
        onChange={setCat}
        categories={['clothing', 'accessories', 'avatars', 'backgrounds', 'animations', 'special']}
      />
      <div className="chips" role="group" aria-label={t('inventory.showLabel')}>
        {(['acquired', 'owned', 'locked', 'all'] as const).map((s) => (
          <button
            key={s}
            type="button"
            className="chip"
            data-active={show === s}
            aria-pressed={show === s}
            onClick={() => setShow(s)}
          >
            {t(`inventory.show.${s}`)}
          </button>
        ))}
      </div>
      {notice && (
        <p className="note" role="status">
          {notice}
        </p>
      )}
      {items.length === 0 ? (
        <div className="card stack center" data-testid="inventory-empty">
          <Eagle size={72} emotion="waiting" />
          <p>{show === 'locked' ? t('inventory.noLocked') : t('inventory.empty')}</p>
          <Link className="btn btn--primary" to="/store">
            {t('inventory.goStore')}
          </Link>
        </div>
      ) : (
        <ul className="list store__grid">
          {items.map((i) => {
            const own = isOwned(i, player);
            const worn = look[i.layer] === i.id;
            const missing = missingRequirement(i, player);
            return (
              <li key={i.id} className="store-item card" data-testid={`inv-${i.id}`} data-worn={worn}>
                <ItemThumb item={i} look={look} />
                <span className="store-item__text">
                  <strong>{itemName(t, i)}</strong>
                  <span className="note">{t(`store.layers.${i.layer}`)}</span>
                  <span className="row store-item__meta">
                    <RarityBadge rarity={i.rarity} />
                    {worn && <span className="badge badge--ok">{t('inventory.equipped')}</span>}
                    {!own && <LockedTag />}
                  </span>
                  {!own && missing && <span className="note">{missingText(t, missing)}</span>}
                </span>
                {own ? (
                  <button type="button" className="btn" aria-pressed={worn} onClick={() => void toggle(i.id)}>
                    {worn ? t('inventory.unequip') : t('inventory.equip')}
                  </button>
                ) : (
                  <Link className="btn btn--ghost" to="/store">
                    {t('inventory.seeStore')}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <section className="stack" aria-labelledby="acq-h">
        <h2 id="acq-h">{t('inventory.acquisitions')}</h2>
        {!history || history.length === 0 ? (
          <p className="muted">{t('inventory.noAcquisitions')}</p>
        ) : (
          <ul className="list">
            {history.map((h) => (
              <li key={h.id} className="card row" style={{ justifyContent: 'space-between' }}>
                <span>
                  {h.itemId === 'protector' ? t('store.consumable.protector.name') : itemName(t, getItem(h.itemId))}
                </span>
                <span className="note">
                  {t(`inventory.acq.${h.reason === 'purchase' ? 'purchase' : 'unlock'}`)} ·{' '}
                  {new Date(h.occurredAt).toLocaleDateString(i18n.language)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
