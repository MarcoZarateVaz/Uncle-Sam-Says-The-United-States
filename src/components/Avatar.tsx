import { lazy, Suspense } from 'react';
import { useAvatarLook } from '../app/data.ts';

// El dibujo por capas y el catálogo se descargan aparte: no cuentan en el JS inicial (S50).
const AvatarLayers = lazy(() => import('./AvatarLayers.tsx').then((m) => ({ default: m.AvatarLayers })));
const AvatarPreset = lazy(() => import('./AvatarPreset.tsx').then((m) => ({ default: m.AvatarPreset })));

const placeholder = (size: number) => (
  <span style={{ display: 'inline-block', width: size, height: size }} aria-hidden="true" />
);

/** Avatar prediseñado por id (bienvenida, S16): se dibuja con las mismas capas que el avatar personalizado. */
export function Avatar({ id, size = 56 }: { id: string; size?: number }) {
  return (
    <Suspense fallback={placeholder(size)}>
      <AvatarPreset id={id} size={size} />
    </Suspense>
  );
}

/** El avatar guardado de la persona (S37): refleja lo equipado en el inventario. */
export function MyAvatar({ size = 56 }: { size?: number }) {
  const look = useAvatarLook();
  if (!look) return placeholder(size);
  return (
    <Suspense fallback={placeholder(size)}>
      <AvatarLayers look={look} size={size} />
    </Suspense>
  );
}
