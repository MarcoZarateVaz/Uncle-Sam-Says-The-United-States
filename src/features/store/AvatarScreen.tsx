import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useAvatarLook, usePlayerState } from '../../app/data.ts';
import { AvatarLayers } from '../../components/AvatarLayers.tsx';
import { Sheet } from '../../components/Sheet.tsx';
import { equip, rotate, type AvatarConfig } from '../../engines/store/avatar.ts';
import {
  AVATAR_LAYERS,
  getItem,
  isOwned,
  itemsInLayer,
  type AvatarLayer,
  type Layer,
} from '../../engines/store/catalog.ts';
import { resetAvatar, saveAvatar } from '../../services/store.ts';
import { IconChevron, IconBack, IconLock } from '../../components/Icons.tsx';
import { itemName } from './shared.tsx';

/**
 * Editor del avatar (S37): vista previa interactiva, rotación de opciones, guardar, cancelar y restablecer.
 * Se puede previsualizar lo bloqueado; solo se guarda lo que se posee.
 */
export function AvatarScreen() {
  const { t } = useTranslation();
  const saved = useAvatarLook();
  const player = usePlayerState();
  const [edited, setDraft] = useState<AvatarConfig | null>(null);
  const [layer, setLayer] = useState<AvatarLayer>('hair');
  const [message, setMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const items = useMemo(() => itemsInLayer(layer), [layer]);
  if (!saved || !player) return <p className="muted">{t('app.loading')}</p>;
  const look = { ...saved, ...edited } as Record<Layer, string>;
  const dirty = AVATAR_LAYERS.some((l) => look[l] !== saved[l]);
  const locked = AVATAR_LAYERS.map((l) => getItem(look[l], l)).filter((i) => !isOwned(i, player));
  const pick = (id: string) => {
    const item = getItem(id);
    setMessage(null);
    // Se puede mirar lo bloqueado; el resto de reglas (incompatibilidades) se aplican igual.
    const r = equip(look, item, { ...player, owned: new Set([...player.owned, id]) });
    if (r) {
      setDraft(r.config);
      if (r.displaced.length)
        setMessage(t('inventory.displaced', { names: r.displaced.map((d) => itemName(t, getItem(d))).join(', ') }));
    }
  };
  const save = async () => {
    await saveAvatar(look);
    setDraft(null);
    setMessage(t('avatarEditor.saved'));
  };
  return (
    <div className="stack avatar-editor">
      <h1>{t('screens.avatar')}</h1>
      <div className="card avatar-stage">
        <AvatarLayers look={look} size={128} title={t('avatarEditor.preview')} />
        {dirty && (
          <p className="badge" role="status" data-testid="unsaved">
            {t('avatarEditor.unsaved')}
          </p>
        )}
      </div>
      <div className="chips" role="group" aria-label={t('avatarEditor.layerLabel')}>
        {AVATAR_LAYERS.map((l) => (
          <button
            key={l}
            type="button"
            className="chip"
            data-active={layer === l}
            aria-pressed={layer === l}
            onClick={() => setLayer(l)}
          >
            {t(`store.layers.${l}`)}
          </button>
        ))}
      </div>
      <div className="row avatar-editor__rotate">
        <button
          type="button"
          className="icon-btn"
          aria-label={t('avatarEditor.prev')}
          onClick={() => setDraft({ ...look, [layer]: rotate(look, layer, items, -1) })}
        >
          <IconBack />
        </button>
        <strong data-testid="current-option">{itemName(t, getItem(look[layer], layer))}</strong>
        <button
          type="button"
          className="icon-btn"
          aria-label={t('avatarEditor.next')}
          onClick={() => setDraft({ ...look, [layer]: rotate(look, layer, items, 1) })}
        >
          <IconChevron />
        </button>
      </div>
      <ul className="list option-grid" aria-label={t('avatarEditor.options', { layer: t(`store.layers.${layer}`) })}>
        {items.map((i) => {
          const own = isOwned(i, player);
          return (
            <li key={i.id}>
              <button
                type="button"
                className="option card"
                aria-pressed={look[layer] === i.id}
                data-testid={`opt-${i.id}`}
                onClick={() => pick(i.id)}
              >
                <AvatarLayers look={{ ...look, [layer]: i.id }} size={48} />
                <span>{itemName(t, i)}</span>
                {!own && (
                  <span className="note">
                    <IconLock size={14} /> {t('store.locked')}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      {message && (
        <p className="note" role="status">
          {message}
        </p>
      )}
      {locked.length > 0 && (
        <div className="card stack" role="status">
          <p>{t('avatarEditor.lockedWarn', { names: locked.map((i) => itemName(t, i)).join(', ') })}</p>
          <Link className="btn btn--ghost" to="/store">
            {t('inventory.goStore')}
          </Link>
        </div>
      )}
      <div className="stack">
        <button
          type="button"
          className="btn btn--primary btn--block"
          disabled={!dirty || locked.length > 0}
          onClick={() => void save()}
        >
          {t('avatarEditor.save')}
        </button>
        <button
          type="button"
          className="btn btn--block"
          disabled={!dirty}
          onClick={() => {
            setDraft(null);
            setMessage(null);
          }}
        >
          {t('app.cancel')}
        </button>
        <button type="button" className="btn btn--ghost btn--block" onClick={() => setConfirmReset(true)}>
          {t('avatarEditor.reset')}
        </button>
      </div>
      {confirmReset && (
        <Sheet title={t('avatarEditor.reset')} onClose={() => setConfirmReset(false)}>
          <div className="stack">
            <p>{t('avatarEditor.resetBody')}</p>
            <button
              type="button"
              className="btn btn--primary btn--block"
              onClick={async () => {
                await resetAvatar();
                setDraft(null);
                setConfirmReset(false);
                setMessage(t('avatarEditor.resetDone'));
              }}
            >
              {t('avatarEditor.reset')}
            </button>
            <button type="button" className="btn btn--ghost btn--block" onClick={() => setConfirmReset(false)}>
              {t('app.cancel')}
            </button>
          </div>
        </Sheet>
      )}
    </div>
  );
}
