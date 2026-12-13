import { describe, expect, it } from 'vitest';
import { addDays, computeStreak } from './streak.ts';

describe('addDays', () => {
  it('cruza meses, años y años bisiestos', () => {
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
});

describe('computeStreak', () => {
  it('sin días: cero', () => {
    expect(computeStreak([], '2026-12-13')).toEqual({ current: 0, record: 0, studiedToday: false });
  });
  it('la racha sigue viva si se estudió ayer', () => {
    const r = computeStreak(['2026-12-10', '2026-12-11', '2026-12-12'], '2026-12-13');
    expect(r.current).toBe(3);
    expect(r.studiedToday).toBe(false);
  });
  it('se corta tras un día sin estudio y conserva el récord', () => {
    const r = computeStreak(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-13'], '2026-12-13');
    expect(r).toEqual({ current: 1, record: 4, studiedToday: true });
  });
  it('ignora duplicados y desorden (mismo resultado tras reiniciar)', () => {
    const a = computeStreak(['2026-12-12', '2026-12-13', '2026-12-12'], '2026-12-13');
    const b = computeStreak(['2026-12-13', '2026-12-12'], '2026-12-13');
    expect(a).toEqual(b);
    expect(a.current).toBe(2);
  });
});
