/**
 * Reportes de problemas y de ejercicios (S45). Puro: categorías, validación, estados, CSV seguro y reintentos.
 * No hay red aquí: un reporte solo pasa a «confirmado» con un acuse verificable (S45-R07), que este módulo no fabrica.
 */
export const GENERAL_CATEGORIES = [
  'no_load',
  'no_save',
  'visual',
  'install',
  'freeze',
  'audio',
  'mic',
  'translation',
  'animation',
  'rewards',
  'other',
] as const;

export const EXERCISE_CATEGORIES = [
  'my_answer_correct',
  'question_wrong',
  'official_wrong',
  'translation_wrong',
  'explanation_wrong',
  'outdated',
  'speech_failed',
  'pronunciation_wrong',
  'audio_mismatch',
  'other',
] as const;

export const STATUSES = ['draft', 'pending', 'sending', 'confirmed', 'failed', 'retry_scheduled'] as const;
export type ReportStatus = (typeof STATUSES)[number];
export type ReportKind = 'general' | 'exercise';

export const COMMENT_MAX = 1000;
const FIELD_MAX = 500;

/** Los 19 campos posibles de S45; los que no aplican quedan vacíos. */
export interface ReportRecord {
  id: string;
  kind: ReportKind;
  category: string;
  exerciseId: string | null;
  questionId: string | null;
  examVersion: string | null;
  contentVersion: string;
  appVersion: string;
  question: string | null;
  userAnswer: string | null;
  transcript: string | null;
  acceptedAnswers: string[];
  outcome: string | null;
  language: string;
  createdAt: number;
  updatedAt: number;
  /** Solo datos técnicos mínimos: modo de visualización y conexión. Nunca identificadores del dispositivo. */
  technical: string;
  comment: string;
  status: ReportStatus;
  attempts: number;
  nextAttemptAt: number | null;
  lastError: string | null;
}

export interface ReportInput {
  id: string;
  kind: ReportKind;
  category: string;
  now: number;
  language: string;
  appVersion: string;
  contentVersion: string;
  technical?: string;
  examVersion?: string | null;
  exerciseId?: string | null;
  questionId?: string | null;
  question?: string | null;
  userAnswer?: string | null;
  transcript?: string | null;
  acceptedAnswers?: readonly string[];
  outcome?: string | null;
  comment?: string;
}

/** Quita caracteres de control y recorta. Los textos se muestran siempre como texto, nunca como HTML. */
export function cleanText(s: string | null | undefined, max = FIELD_MAX): string {
  const keep = (c: string) => {
    const n = c.charCodeAt(0);
    return n === 9 || n === 10 || n === 13 || (n > 31 && n !== 127);
  };
  return [...(s ?? '')].filter(keep).join('').trim().slice(0, max);
}

const orNull = (s: string | null | undefined, max = FIELD_MAX) => cleanText(s, max) || null;

export function isCategory(kind: ReportKind, category: string): boolean {
  return (kind === 'general' ? GENERAL_CATEGORIES : EXERCISE_CATEGORIES).some((c) => c === category);
}

/** Crea un borrador. Devuelve `null` si la categoría no corresponde al tipo. */
export function buildReport(i: ReportInput): ReportRecord | null {
  if (!isCategory(i.kind, i.category)) return null;
  return {
    id: i.id,
    kind: i.kind,
    category: i.category,
    exerciseId: orNull(i.exerciseId, 100),
    questionId: orNull(i.questionId, 100),
    examVersion: orNull(i.examVersion, 60),
    contentVersion: cleanText(i.contentVersion, 60),
    appVersion: cleanText(i.appVersion, 30),
    question: orNull(i.question),
    userAnswer: orNull(i.userAnswer),
    transcript: orNull(i.transcript),
    acceptedAnswers: (i.acceptedAnswers ?? [])
      .map((a) => cleanText(a, 200))
      .filter(Boolean)
      .slice(0, 10),
    outcome: orNull(i.outcome, 40),
    language: cleanText(i.language, 10),
    createdAt: i.now,
    updatedAt: i.now,
    technical: cleanText(i.technical, 120),
    comment: cleanText(i.comment, COMMENT_MAX),
    status: 'draft',
    attempts: 0,
    nextAttemptAt: null,
    lastError: null,
  };
}

/** Transiciones permitidas (S45-R04). Desde «confirmado» no se vuelve atrás. */
const NEXT: Record<ReportStatus, readonly ReportStatus[]> = {
  draft: ['pending'],
  pending: ['sending'],
  sending: ['confirmed', 'failed'],
  failed: ['retry_scheduled', 'sending'],
  retry_scheduled: ['sending'],
  confirmed: [],
};

export const canMove = (from: ReportStatus, to: ReportStatus): boolean => NEXT[from].includes(to);

/** Espera antes del siguiente intento: 1 min, 5 min, 30 min, 2 h y, como máximo, 12 h (reintentos progresivos). */
const BACKOFF_MS = [60_000, 300_000, 1_800_000, 7_200_000, 43_200_000];
export const backoffMs = (attempts: number): number =>
  BACKOFF_MS[Math.min(BACKOFF_MS.length - 1, Math.max(0, attempts - 1))] ?? 43_200_000;

export interface ReportFilter {
  from?: string; // YYYY-MM-DD (hora local ya convertida por quien llama)
  to?: string;
  category?: string;
  status?: ReportStatus;
  kind?: ReportKind;
}

export function filterReports(
  rows: readonly ReportRecord[],
  f: ReportFilter,
  dayOf: (ms: number) => string,
): ReportRecord[] {
  return rows.filter((r) => {
    const d = dayOf(r.createdAt);
    return (
      (!f.from || d >= f.from) &&
      (!f.to || d <= f.to) &&
      (!f.category || r.category === f.category) &&
      (!f.status || r.status === f.status) &&
      (!f.kind || r.kind === f.kind)
    );
  });
}

export const CSV_COLUMNS = [
  'id',
  'kind',
  'category',
  'exerciseId',
  'questionId',
  'examVersion',
  'contentVersion',
  'appVersion',
  'question',
  'userAnswer',
  'transcript',
  'acceptedAnswers',
  'outcome',
  'language',
  'createdAt',
  'technical',
  'comment',
  'status',
  'attempts',
] as const;

/**
 * Una celda de CSV (S45-R05): si empieza por =, +, -, @, tabulador o retorno, Excel y Sheets la tratarían como fórmula,
 * así que se antepone una comilla simple. Se entrecomilla si hay comas, comillas o saltos de línea.
 */
export function csvCell(value: string | number | null | undefined): string {
  let s = value === null || value === undefined ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** CSV UTF-8 con BOM (Excel lo necesita para los acentos) y saltos CRLF. */
export function toCsv(rows: readonly ReportRecord[]): string {
  const head = CSV_COLUMNS.join(',');
  const lines = rows.map((r) =>
    CSV_COLUMNS.map((c) => {
      if (c === 'acceptedAnswers') return csvCell(r.acceptedAnswers.join(' | '));
      if (c === 'createdAt') return csvCell(new Date(r.createdAt).toISOString());
      return csvCell(r[c]);
    }).join(','),
  );
  return `\uFEFF${[head, ...lines].join('\r\n')}\r\n`;
}
