import type { Clock } from '../engines/clock.ts';
import { localDate } from '../engines/clock.ts';

/** Reloj real del dispositivo. Las pruebas inyectan uno fijo. */
export const systemClock: Clock = {
  now: () => Date.now(),
  timeZone: () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
};

export function todayLocal(clock: Clock = systemClock): string {
  return localDate(clock.now(), clock.timeZone());
}

export function newId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}
