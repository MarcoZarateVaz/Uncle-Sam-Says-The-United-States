import type { OfficialTerm, OfficialsData } from './officials.ts';

/**
 * Cuándo hay que volver a verificar los datos gubernamentales (S14-R03, S14-R04). Puro: recibe los datos y la fecha.
 * Un dato temporal necesita reverificación si la última verificación es antigua o si algún cambio de mandato
 * ocurrió después de ella (alguien pudo renunciar, perder una elección o ser sustituido).
 */
export const STALE_DAYS = 45;
export const SOON_DAYS = 14;

export type Finding =
  | { kind: 'stale'; days: number }
  | { kind: 'changed'; scope: string; date: string }
  | { kind: 'soon'; scope: string; date: string; days: number }
  | { kind: 'pending'; scope: string };

const DAY = 86_400_000;
export const daysBetweenDates = (a: string, b: string): number =>
  Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / DAY);

function scan(scope: string, terms: readonly OfficialTerm[], d: OfficialsData, today: string, out: Finding[]) {
  for (const t of terms) {
    if (t.status === 'pending') out.push({ kind: 'pending', scope });
    for (const edge of [t.startsOn, t.endsOn]) {
      if (!edge) continue;
      if (edge > d.verifiedAt && edge <= today) out.push({ kind: 'changed', scope, date: edge });
      else if (edge > today && daysBetweenDates(today, edge) <= SOON_DAYS)
        out.push({ kind: 'soon', scope, date: edge, days: daysBetweenDates(today, edge) });
    }
  }
}

export function reviewFindings(d: OfficialsData, today: string): Finding[] {
  const out: Finding[] = [];
  const age = daysBetweenDates(d.verifiedAt, today);
  if (age > STALE_DAYS) out.push({ kind: 'stale', days: age });
  for (const [key, e] of Object.entries(d.federal)) scan(key, e.terms, d, today, out);
  for (const [id, s] of Object.entries(d.states)) {
    scan(`${id}:governor`, s.governors, d, today, out);
    s.senators.forEach((seat, i) => scan(`${id}:senator${i + 1}`, seat, d, today, out));
  }
  // Sin duplicados exactos.
  return out.filter((f, i) => out.findIndex((g) => JSON.stringify(g) === JSON.stringify(f)) === i);
}

/** Exigen volver a verificar (hacen fallar la comprobación programada); «soon» y «pending» solo informan. */
export const needsReverification = (f: readonly Finding[]): boolean =>
  f.some((x) => x.kind === 'stale' || x.kind === 'changed');
