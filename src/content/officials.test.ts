import { beforeAll, describe, expect, it } from 'vitest';
import { ensureOfficials, federalAnswer, governmentOn, stateOfficialsOn } from './index.ts';
import { termsOn } from './officials.ts';
import { resolveQuestion } from '../services/questions.ts';
import { buildOfficialContent, type OfficialBank } from './official.ts';
import bank2008 from './banks/uscis-2008.json';
import bank2025 from './banks/uscis-2025.json';

beforeAll(async () => {
  await ensureOfficials();
});

const qs2025 = buildOfficialContent(bank2025 as unknown as OfficialBank).questions;
const qs2008 = buildOfficialContent(bank2008 as unknown as OfficialBank).questions;
const find = (qs: typeof qs2025, re: RegExp) => qs.find((q) => re.test(q.text))!;
const names = (qid: string, qs: typeof qs2025, ctx: { stateId: string | null; today: string }) =>
  resolveQuestion(
    qs.find((q) => q.id === qid)!,
    ctx,
  ).concepts.flatMap((c) => c.answers);

describe('cargos federales por fecha', () => {
  it('hoy', () => {
    expect(federalAnswer('president', '2026-12-16')?.answers[0]).toBe('Donald J. Trump');
    expect(federalAnswer('vice_president', '2026-12-16')?.answers[0]).toBe('JD Vance');
    expect(federalAnswer('speaker', '2026-12-16')?.answers[0]).toBe('Mike Johnson');
    expect(federalAnswer('chief_justice', '2026-12-16')?.answers[0]).toBe('John Roberts');
    expect(federalAnswer('justice_count', '2026-12-16')?.answers[0]).toBe('Nine (9)');
    expect(federalAnswer('president_party', '2026-12-16')?.answers[0]).toBe('Republican');
  });
  it('el 3 de enero de 2027 el Presidente de la Cámara deja de calificarse hasta que se verifique al nuevo', () => {
    expect(federalAnswer('speaker', '2027-01-02')?.answers[0]).toBe('Mike Johnson');
    expect(federalAnswer('speaker', '2027-01-03')).toBeNull();
    const q = find(qs2025, /Speaker of the House/);
    expect(resolveQuestion(q, { stateId: null, today: '2027-01-03' }).missingProfileData).toBe('official_update');
  });
  it('el 20 de enero de 2029 termina el mandato presidencial y no se inventa un sucesor', () => {
    expect(federalAnswer('president', '2029-01-19')?.answers[0]).toBe('Donald J. Trump');
    expect(federalAnswer('president', '2029-01-20')).toBeNull();
    expect(federalAnswer('vice_president', '2029-01-20')).toBeNull();
  });
  it('las preguntas oficiales de cada versión usan el cargo correcto', () => {
    const today = '2026-12-16';
    const ctx = { stateId: null, today };
    expect(names('q.2025.038', qs2025, ctx)).toContain('Donald J. Trump');
    expect(names('q.2025.039', qs2025, ctx)).toContain('JD Vance');
    expect(names('q.2025.030', qs2025, ctx)).toContain('Mike Johnson');
    expect(names('q.2025.057', qs2025, ctx)).toContain('John Roberts');
    expect(names('q.2008.028', qs2008, ctx)).toContain('Donald J. Trump');
    expect(names('q.2008.029', qs2008, ctx)).toContain('JD Vance');
    expect(names('q.2008.039', qs2008, ctx)).toContain('Nine (9)');
    expect(names('q.2008.040', qs2008, ctx)).toContain('John Roberts');
    expect(names('q.2008.046', qs2008, ctx)).toContain('Republican');
    expect(names('q.2008.047', qs2008, ctx)).toContain('Mike Johnson');
  });
});

describe('estado: sale solo con elegir el estado', () => {
  const today = '2026-12-16';
  it('capital, gobernador y senadores verificados', () => {
    const tx = governmentOn(today).states.find((s) => s.id === 'TX')!;
    expect(tx).toMatchObject({ capital: 'Austin', governor: 'Greg Abbott' });
    expect(tx.senators.sort()).toEqual(['John Cornyn', 'Ted Cruz']);
    expect(tx.validationStatus).toBe('verified');
    const q = qs2025.find((x) => x.dynamicAnswer === 'state_capital')!;
    const r = resolveQuestion(q, { stateId: 'TX', today });
    expect(r.missingProfileData).toBeNull();
    expect(r.concepts[0]!.answers).toEqual(['Austin']);
  });
  it('cada estado tiene capital y gobernador verificados hoy', () => {
    for (const s of governmentOn(today).states.filter((x) => x.jurisdictionType === 'state')) {
      expect(s.capital, s.id).toBeTruthy();
      expect(s.governor, s.id).toBeTruthy();
      expect(s.senators.length, s.id).toBeGreaterThanOrEqual(1);
    }
  });
  it('Alaska ya tiene gobernador nuevo (asumió el 7 de diciembre)', () => {
    expect(governmentOn('2026-12-06').states.find((s) => s.id === 'AK')!.governor).toBe('Mike Dunleavy');
    expect(governmentOn(today).states.find((s) => s.id === 'AK')!.governor).toBe('Jonathan Kreiss-Tomkins');
  });
  it('Oklahoma: Hern juró el 30 de noviembre; antes no cuenta', () => {
    expect(governmentOn('2026-11-29').states.find((s) => s.id === 'OK')!.senators).not.toContain('Kevin Hern');
    expect(governmentOn(today).states.find((s) => s.id === 'OK')!.senators).toContain('Kevin Hern');
  });
  it('las elecciones especiales sin fecha de toma de posesión confirmada no se califican', () => {
    const oh = governmentOn(today).states.find((s) => s.id === 'OH')!;
    expect(oh.senators).toEqual(['Bernie Moreno']);
    const sc = governmentOn(today).states.find((s) => s.id === 'SC')!;
    expect(sc.senators).toEqual(['Tim Scott']);
  });
  it('el 3 de enero de 2027 cambian solos los senadores que perdieron o se retiraron', () => {
    const nc = (d: string) =>
      governmentOn(d)
        .states.find((s) => s.id === 'NC')!
        .senators.sort();
    expect(nc('2027-01-02')).toEqual(['Thom Tillis', 'Ted Budd'].sort());
    expect(nc('2027-01-03')).toEqual(['Roy Cooper', 'Ted Budd'].sort());
    const tx = (d: string) =>
      governmentOn(d)
        .states.find((s) => s.id === 'TX')!
        .senators.sort();
    expect(tx('2027-01-03')).toEqual(['James Talarico', 'Ted Cruz']);
    const q = qs2025.find((x) => x.dynamicAnswer === 'senator')!;
    const answers = resolveQuestion(q, { stateId: 'NC', today: '2027-01-03' }).concepts.flatMap((c) => c.answers);
    expect(answers).toContain('Roy Cooper');
    expect(answers).not.toContain('Thom Tillis');
  });
  it('los gobernadores nuevos entran en su fecha; ±7 días de la fecha estimada no se califica', () => {
    const gov = (d: string) => governmentOn(d).states.find((s) => s.id === 'TX')!.governor;
    expect(gov('2027-01-05')).toBe('Greg Abbott');
    expect(gov('2027-01-12')).toBeNull();
    expect(gov('2027-01-19')).toBeNull();
    expect(gov('2027-01-26')).toBeNull();
    expect(gov('2027-01-27')).toBe('Gina Hinojosa');
    // Un gobernador reelegido no cambia nunca.
    expect(governmentOn('2027-01-19').states.find((s) => s.id === 'PA')!.governor).toBe('Josh Shapiro');
  });
  it('Klobuchar y Blackburn dejan el Senado al asumir como gobernadoras: no se inventa sucesor', () => {
    const mn = stateOfficialsOn('MN', '2027-02-01');
    expect(mn.governor?.name).toBe('Amy Klobuchar');
    expect(mn.senators.map((s) => s.name)).toEqual(['Peggy Flanagan']);
  });
  it('D.C. no tiene capital, gobernador ni senadores', () => {
    const dc = governmentOn(today).states.find((s) => s.id === 'DC')!;
    expect(dc.capital).toBeNull();
    expect(dc.governor).toBeNull();
    expect(dc.senators).toEqual([]);
  });
  it('un mandato pendiente nunca se usa', () => {
    expect(
      termsOn(
        [{ name: 'X', party: null, startsOn: null, endsOn: null, status: 'pending', sources: [], startBasis: 'law' }],
        today,
        7,
      ),
    ).toEqual([]);
  });
});
