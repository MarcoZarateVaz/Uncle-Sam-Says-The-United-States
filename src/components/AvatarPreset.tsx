import { presetAvatar } from '../engines/store/avatar.ts';
import { AvatarLayers } from './AvatarLayers.tsx';

/** Avatar prediseñado por id. Vive aparte para que el catálogo se cargue bajo demanda (S50). */
export function AvatarPreset({ id, size }: { id: string; size: number }) {
  return <AvatarLayers look={presetAvatar(id)} size={size} />;
}
