import { describe, expect, it } from 'vitest';
import officialsJson from './officials.json';
import { needsReverification, reviewFindings, STALE_DAYS } from './freshness.ts';
import type { OfficialsData } from './officials.ts';

const data = officialsJson as unknown as OfficialsData;

describe('vigencia de los datos gubernamentales (S14-R03, S14-R04)', () => {
  it('recién verificados no piden reverificación', () => {
    const f = reviewFindings(data, data.verifiedAt);
    expect(needsReverification(f)).toBe(false);
  });

  it('pasados los días de vigencia piden reverificación', () => {
    const d = new Date(`${data.verifiedAt}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + STALE_DAYS + 1);
    const f = reviewFindings(data, d.toISOString().slice(0, 10));
    expect(f.some((x) => x.kind === 'stale')).toBe(true);
    expect(needsReverification(f)).toBe(true);
  });

  it('un cambio de mandato posterior a la verificación pide reverificar aunque sea reciente', () => {
    // El 3 de enero de 2027 cambian cargos federales y senadores: tras esa fecha hay que volver a comprobar.
    const f = reviewFindings({ ...data, verifiedAt: '2026-12-20' }, '2027-01-05');
    expect(f.some((x) => x.kind === 'changed' && x.date === '2027-01-03')).toBe(true);
    expect(needsReverification(f)).toBe(true);
    // Si se verificó después del cambio, ya no.
    const g = reviewFindings({ ...data, verifiedAt: '2027-01-04' }, '2027-01-04');
    expect(g.some((x) => x.kind === 'changed')).toBe(false);
  });

  it('avisa con antelación de un cambio próximo sin exigir todavía la reverificación', () => {
    const f = reviewFindings(data, '2026-12-25');
    expect(f.some((x) => x.kind === 'soon')).toBe(true);
    expect(needsReverification(f)).toBe(false);
  });

  it('los mandatos pendientes se informan pero no bloquean', () => {
    const f = reviewFindings(data, data.verifiedAt);
    expect(f.some((x) => x.kind === 'pending')).toBe(true);
  });
});
