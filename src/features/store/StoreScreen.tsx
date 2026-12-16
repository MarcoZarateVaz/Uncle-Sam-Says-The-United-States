import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useAvatarLook, usePlayerState } from '../../app/data.ts';
import { AvatarLayers, type AvatarLook } from '../../components/AvatarLayers.tsx';
import { Eagle } from '../../components/Eagle.tsx';
import { IconCoin } from '../../components/Icons.tsx';
import { Sheet } from '../../components/Sheet.tsx';
import {
  CATALOG,
  CONSUMABLES,
  checkPurchase,
  isOwned,
  missingRequirement,
  type PlayerState,
  type StoreCategory,
} from '../../engines/store/catalog.ts';
import { cue } from '../../services/feedback.ts';
import { newId } from '../../services/clock.ts';
import { purchase } from '../../services/store.ts';
import { usePreferences } from '../../app/data.ts';
import {
  CategoryChips,
  ItemThumb,
  LockedTag,
  Price,
  RarityBadge,
  isConsumable,
  itemDescription,
  itemName,
  missingText,
  type AnyItem,
} from './shared.tsx';

/** Tienda (S38): 8 categorías, ficha con vista previa y confirmación. Solo monedas virtuales, sin pagos reales. */
export function StoreScreen() {
  const { t } = useTranslation();
  const player = usePlayerState();
  const look = useAvatarLook();
  const [cat, setCat] = useState<StoreCategory | 'all'>('all');
  const [open, setOpen] = useState<AnyItem | null>(null);
  const items = useMemo<AnyItem[]>(
    () => [...CONSUMABLES, ...CATALOG].filter((i) => cat === 'all' || i.category === cat),
    [cat],
  );
  if (!player || !look) return <p className="muted">{t('app.loading')}</p>;
  return (
    <div className="stack store">
      <h1>{t('nav.store')}</h1>
      <p className="row store__balance" data-testid="store-balance">
        <IconCoin size={22} />
        <strong>{t('store.balance', { count: player.coins })}</strong>
      </p>
      <p className="note">{t('store.virtualOnly')}</p>
      <CategoryChips value={cat} onChange={setCat} />
      {cat === 'boosters' && (
        <div className="card stack center">
          <Eagle size={72} emotion="understanding" />
          <p>{t('store.boostersEmpty')}</p>
        </div>
      )}
      {items.length === 0 && cat !== 'boosters' && <p className="muted">{t('store.noItems')}</p>}
      <ul className="list store__grid">
        {items.map((i) => {
          const owned = !isConsumable(i) && isOwned(i, player);
          const missing = missingRequirement(i, player);
          return (
            <li key={i.id}>
              <button
                type="button"
                className="store-item card"
                data-testid={`item-${i.id}`}
                data-owned={owned}
                onClick={() => setOpen(i)}
              >
                <ItemThumb item={i} look={look} />
                <span className="store-item__text">
                  <strong>{itemName(t, i)}</strong>
                  <span className="note">{t(`store.categories.${i.category}`)}</span>
                  <span className="row store-item__meta">
                    <RarityBadge rarity={i.rarity} />
                    {owned ? (
                      <span className="badge badge--ok">{t('store.owned')}</span>
                    ) : missing ? (
                      <LockedTag />
                    ) : i.unlock.type === 'free' ? (
                      <span className="badge badge--ok">{t('store.free')}</span>
                    ) : (i.price ?? 0) > 0 ? (
                      <Price price={i.price ?? 0} />
                    ) : (
                      <span className="badge">{t('store.claimable')}</span>
                    )}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {open && <ItemSheet item={open} player={player} look={look} onClose={() => setOpen(null)} />}
    </div>
  );
}

function ItemSheet({
  item,
  player,
  look,
  onClose,
}: {
  item: AnyItem;
  player: PlayerState;
  look: AvatarLook;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const prefs = usePreferences();
  // Una intención por apertura de la ficha: pulsar dos veces o reintentar tras un cierre no cobra dos veces.
  const intent = useRef(newId());
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ price: number } | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const check = checkPurchase(item, player);
  const price = item.price ?? 0;
  const owned = !isConsumable(item) && isOwned(item, player);
  const missing = missingRequirement(item, player);
  const confirm = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const r = await purchase(item.id, intent.current);
      if (r.status === 'bought' || r.status === 'duplicate') {
        setDone({ price: r.status === 'bought' ? r.price : price });
        cue('reward', prefs);
      } else setFailed(r.check.reason);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Sheet title={itemName(t, item)} onClose={onClose}>
      <div className="stack center item-sheet" data-testid="item-sheet">
        {!isConsumable(item) ? (
          <AvatarLayers look={{ ...look, [item.layer]: item.id }} size={128} title={t('store.preview')} />
        ) : (
          <ItemThumb item={item} look={look} size={96} />
        )}
        <p className="note">{itemDescription(t, item)}</p>
        <p className="row" style={{ justifyContent: 'center' }}>
          <RarityBadge rarity={item.rarity} />
          {price > 0 && <Price price={price} />}
        </p>
        {isConsumable(item) && (
          <p className="note">{t('store.stock', { count: player.protectorStock, max: item.max })}</p>
        )}
        {missing && (
          <p className="note" role="status">
            {t('store.requires')}: {missingText(t, missing)}
          </p>
        )}
        {!done && check.ok && (
          <dl className="stat-grid" aria-label={t('store.balanceChange')}>
            <div className="stat">
              <dt>{t('store.balanceBefore')}</dt>
              <dd className="stat__value">{player.coins}</dd>
            </div>
            <div className="stat">
              <dt>{t('store.balanceAfter')}</dt>
              <dd className="stat__value" data-testid="balance-after">
                {check.balanceAfter}
              </dd>
            </div>
          </dl>
        )}
        {!done && !check.ok && check.reason === 'coins' && (
          <p className="note" role="status" data-testid="missing-coins">
            {t('store.missingCoins', { count: check.short })} {t('store.earnHint')}
          </p>
        )}
        {!done && owned && <p className="badge badge--ok">{t('store.alreadyOwned')}</p>}
        {!done && !check.ok && check.reason === 'max' && <p className="note">{t('store.maxStock')}</p>}
        {failed && <p role="alert">{t(`store.failed.${failed}`)}</p>}
        {done ? (
          <>
            <p className="speech" role="status" data-testid="bought">
              {done.price > 0 ? t('store.boughtMsg') : t('store.claimedMsg')}
            </p>
            {!isConsumable(item) && (
              <button type="button" className="btn btn--primary btn--block" onClick={() => navigate('/inventory')}>
                {t('store.goInventory')}
              </button>
            )}
            <button type="button" className="btn btn--block" onClick={onClose}>
              {t('app.continue')}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="btn btn--primary btn--block"
              disabled={!check.ok || busy}
              onClick={() => void confirm()}
              data-testid="confirm-buy"
            >
              {price > 0 ? t('store.buy', { count: price }) : t('store.claim')}
            </button>
            <button type="button" className="btn btn--ghost btn--block" onClick={onClose}>
              {t('app.cancel')}
            </button>
            {!isConsumable(item) && (
              <Link className="note" to="/avatar" onClick={onClose}>
                {t('store.tryInEditor')}
              </Link>
            )}
          </>
        )}
      </div>
    </Sheet>
  );
}
