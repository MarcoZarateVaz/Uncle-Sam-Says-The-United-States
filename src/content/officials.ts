import type { GovernmentData } from './schema.ts';

/**
 * Cargos y respuestas que cambian con las elecciones (S13, S14). Cada dato es un mandato con fechas de inicio y fin y
 * fuentes: con solo mirar la fecha de hoy se sabe quién ocupa el cargo, sin actualizar la app el día del cambio.
 *
 * Reglas de seguridad:
 *  - solo se usa un mandato `verified` (dos o más fuentes que coinciden);
 *  - si la fecha cae a menos de `uncertainDays` días de un cambio cuya fecha es una estimación, no se califica;
 *  - si no hay ningún mandato aplicable (p. ej. un Presidente de la Cámara aún no elegido), no se califica y no se inventa.
 */
export interface OfficialTerm {
  name: string;
  party: string | null;
  startsOn: string | null;
  endsOn: string | null;
  status: 'verified' | 'pending';
  sources: string[];
  startBasis: 'law' | 'rule';
  variants?: string[];
  note?: string;
  startUncertain?: boolean;
  endUncertain?: boolean;
}
export interface FederalEntry {
  terms: OfficialTerm[];
  distractors: string[];
}
export interface StateOfficials {
  capital: { name: string; status: 'verified' | 'pending'; sources: string[] } | null;
  governors: OfficialTerm[];
  senators: OfficialTerm[][];
}
export interface OfficialsData {
  versionId: string;
  publishedAt: string;
  verifiedAt: string;
  uncertainDays: number;
  sources: Record<string, { name: string; url: string; date: string }>;
  federal: Record<string, FederalEntry>;
  states: Record<string, StateOfficials>;
}

const DAY = 86_400_000;
const toDay = (iso: string) => Date.parse(`${iso}T00:00:00Z`) / DAY;

/** Fecha local de hoy como AAAA-MM-DD. */
export function localToday(now: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

/** Mandatos verificados en vigor en `date`. Vacío si no hay ninguno o si la fecha cae en un margen incierto. */
export function termsOn(terms: OfficialTerm[], date: string, uncertainDays: number): OfficialTerm[] {
  const d = toDay(date);
  const near = (edge: string | null) => edge !== null && Math.abs(toDay(edge) - d) <= uncertainDays;
  if (terms.some((t) => (t.startUncertain && near(t.startsOn)) || (t.endUncertain && near(t.endsOn)))) return [];
  return terms.filter(
    (t) =>
      t.status === 'verified' && (t.startsOn === null || date >= t.startsOn) && (t.endsOn === null || date < t.endsOn),
  );
}

export interface FederalAnswer {
  answers: string[];
  distractors: string[];
}

/** Respuesta federal vigente en `date`, o null si no hay una verificada. */
export function federalAnswerOn(data: OfficialsData, key: string, date: string): FederalAnswer | null {
  const entry = data.federal[key];
  if (!entry) return null;
  const [t] = termsOn(entry.terms, date, data.uncertainDays);
  return t ? { answers: [t.name, ...(t.variants ?? [])], distractors: entry.distractors } : null;
}

/** Datos de «Mi estado» vigentes en `date`: solo valores verificados; lo demás queda vacío. */
export function governmentOn(base: GovernmentData, data: OfficialsData | null, date: string): GovernmentData {
  if (!data) return base;
  return {
    ...base,
    versionId: data.versionId,
    publishedAt: data.publishedAt,
    verifiedAt: data.verifiedAt,
    validationStatus: 'verified',
    states: base.states.map((s) => {
      const o = data.states[s.id];
      if (!o) return s;
      const capital = o.capital?.status === 'verified' ? o.capital.name : null;
      const governor = termsOn(o.governors, date, data.uncertainDays)[0]?.name ?? null;
      const senators = [
        ...new Set(o.senators.flatMap((seat) => termsOn(seat, date, data.uncertainDays).map((t) => t.name))),
      ];
      const complete = s.jurisdictionType === 'district' || Boolean(capital && governor && senators.length);
      return {
        ...s,
        capital,
        governor,
        senators,
        lastUpdated: data.verifiedAt,
        validationStatus: complete ? 'verified' : 'pending',
      };
    }),
  };
}

/** Gobernador y senadores vigentes (con variantes de nombre) para calificar respuestas escritas. */
export function stateTermsOn(
  data: OfficialsData | null,
  stateId: string,
  date: string,
): { governor: OfficialTerm | null; senators: OfficialTerm[] } {
  const o = data?.states[stateId];
  if (!data || !o) return { governor: null, senators: [] };
  return {
    governor: termsOn(o.governors, date, data.uncertainDays)[0] ?? null,
    senators: o.senators.flatMap((seat) => termsOn(seat, date, data.uncertainDays)),
  };
}
