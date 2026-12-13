/** Reloj inyectable (ADR-013). Los motores nunca leen la hora del sistema. */
export interface Clock {
  now(): number;
  timeZone(): string;
}

/** Fecha local YYYY-MM-DD de un instante en una zona horaria (nunca UTC a secas, S31). */
export function localDate(instantMs: number, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new globalThis.Date(instantMs));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}
