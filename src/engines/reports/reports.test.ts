import { describe, expect, it } from 'vitest';
import {
  backoffMs,
  buildReport,
  canMove,
  COMMENT_MAX,
  csvCell,
  CSV_COLUMNS,
  EXERCISE_CATEGORIES,
  filterReports,
  GENERAL_CATEGORIES,
  STATUSES,
  toCsv,
  type ReportInput,
} from './reports.ts';

const base: ReportInput = {
  id: 'r1',
  kind: 'exercise',
  category: 'my_answer_correct',
  now: Date.UTC(2026, 11, 17, 15),
  language: 'es',
  appVersion: '0.1.0',
  contentVersion: 'demo',
};

describe('reportes (S45)', () => {
  it('hay 11 categorías generales, 10 de ejercicio, 6 estados y 19 columnas', () => {
    expect(GENERAL_CATEGORIES).toHaveLength(11);
    expect(EXERCISE_CATEGORIES).toHaveLength(10);
    expect(STATUSES).toHaveLength(6);
    expect(CSV_COLUMNS).toHaveLength(19);
  });

  it('nace como borrador, rechaza categorías de otro tipo y limpia el texto', () => {
    const r = buildReport({ ...base, comment: `  hola\u0000${'x'.repeat(2000)}`, userAnswer: '  ok ' });
    expect(r?.status).toBe('draft');
    expect(r?.comment.startsWith('hola')).toBe(true);
    expect(r?.comment.length).toBe(COMMENT_MAX);
    expect(r?.userAnswer).toBe('ok');
    expect(buildReport({ ...base, kind: 'general' })).toBeNull();
  });

  it('solo permite las transiciones previstas y «confirmado» es final', () => {
    expect(canMove('draft', 'pending')).toBe(true);
    expect(canMove('draft', 'confirmed')).toBe(false);
    expect(canMove('pending', 'confirmed')).toBe(false);
    expect(canMove('sending', 'confirmed')).toBe(true);
    expect(canMove('failed', 'retry_scheduled')).toBe(true);
    expect(STATUSES.every((s) => !canMove('confirmed', s))).toBe(true);
  });

  it('los reintentos esperan cada vez más, con tope', () => {
    const w = [1, 2, 3, 4, 5, 9].map(backoffMs);
    expect(w).toEqual([...w].sort((a, b) => a - b));
    expect(w[5]).toBe(w[4]);
  });

  it('CSV: escapa comillas, comas y saltos, y neutraliza fórmulas', () => {
    expect(csvCell('a,b')).toBe('"a,b"');
    expect(csvCell('di "hola"')).toBe('"di ""hola"""');
    expect(csvCell('línea\nnueva')).toBe('"línea\nnueva"');
    for (const f of ['=1+1', '+SUM(A1)', '-2+3', '@cmd', '\t=x']) expect(csvCell(f).startsWith("'")).toBe(true);
    expect(csvCell(null)).toBe('');
    expect(csvCell(3)).toBe('3');
  });

  it('CSV: BOM UTF-8, cabecera de 19 columnas, CRLF y una fila por reporte', () => {
    const r = buildReport({ ...base, comment: '=HYPERLINK("x")', acceptedAnswers: ['uno', 'dos'] });
    const csv = toCsv(r ? [r] : []);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    const lines = csv.slice(1).split('\r\n');
    expect(lines[0]?.split(',')).toHaveLength(19);
    expect(lines).toHaveLength(3);
    expect(lines[1]).toContain("'=HYPERLINK");
    expect(lines[1]).toContain('uno | dos');
  });

  it('filtra por fecha, categoría, estado y tipo', () => {
    const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);
    const a = buildReport({ ...base, id: 'a' });
    const b = buildReport({ ...base, id: 'b', category: 'question_wrong', now: Date.UTC(2026, 11, 20, 15) });
    const rows = [a, b].filter((x): x is NonNullable<typeof x> => !!x);
    expect(filterReports(rows, { from: '2026-12-18' }, day).map((r) => r.id)).toEqual(['b']);
    expect(filterReports(rows, { to: '2026-12-17' }, day).map((r) => r.id)).toEqual(['a']);
    expect(filterReports(rows, { category: 'question_wrong' }, day)).toHaveLength(1);
    expect(filterReports(rows, { status: 'pending' }, day)).toHaveLength(0);
    expect(filterReports(rows, { kind: 'general' }, day)).toHaveLength(0);
  });
});
