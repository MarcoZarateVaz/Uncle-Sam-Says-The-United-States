import { db } from '../database/db.ts';
import { createShakeDetector } from '../engines/reports/shake.ts';

const KEY = 'shakeReport';

type MotionCtor = typeof DeviceMotionEvent & { requestPermission?: () => Promise<'granted' | 'denied'> };

/** ¿Este dispositivo puede avisar de sacudidas? (los ordenadores normalmente no). */
export function shakeAvailable(): boolean {
  return typeof window !== 'undefined' && typeof DeviceMotionEvent !== 'undefined' && 'ondevicemotion' in window;
}

/** Desactivado por defecto: solo se activa si la persona lo elige. */
export async function loadShakeEnabled(): Promise<boolean> {
  const v = (await db.settings.get(KEY))?.value as { enabled?: unknown } | undefined;
  return v?.enabled === true;
}

export async function saveShakeEnabled(enabled: boolean): Promise<void> {
  await db.settings.put({ key: KEY, value: { enabled } });
}

/** iOS exige un permiso explícito, pedido desde un gesto de la persona. En el resto devuelve `true`. */
export async function requestMotionPermission(): Promise<boolean> {
  const ctor = (typeof DeviceMotionEvent === 'undefined' ? undefined : DeviceMotionEvent) as MotionCtor | undefined;
  if (!ctor) return false;
  if (typeof ctor.requestPermission !== 'function') return true;
  try {
    return (await ctor.requestPermission()) === 'granted';
  } catch {
    return false;
  }
}

/** Escucha el acelerómetro y llama a `onShake` en cada sacudida. Devuelve la función que deja de escuchar. */
export function listenForShake(onShake: () => void): () => void {
  const push = createShakeDetector();
  const handler = (e: DeviceMotionEvent) => {
    const a = e.accelerationIncludingGravity;
    if (!a || a.x == null || a.y == null || a.z == null) return;
    if (push({ x: a.x, y: a.y, z: a.z, t: e.timeStamp || Date.now() })) onShake();
  };
  window.addEventListener('devicemotion', handler);
  return () => window.removeEventListener('devicemotion', handler);
}
