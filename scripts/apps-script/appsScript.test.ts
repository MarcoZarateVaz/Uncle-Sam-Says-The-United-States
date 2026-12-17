// @vitest-environment node
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import { buildReport } from '../../src/engines/reports/reports.ts';
import { payloadText, verifyAck } from '../../src/engines/reports/transport.ts';

/** Ejecuta `Code.gs` con dobles de los servicios de Google para comprobar el contrato con la app (S45-R06/R07). */
function setup(props: Record<string, string> = {}) {
  const rows: unknown[][] = [];
  const mails: string[][] = [];
  const cache = new Map<string, string>();
  const sheet = {
    getLastRow: () => rows.length,
    appendRow: (r: unknown[]) => void rows.push(r),
    getRange: (row: number, _c: number, n: number) => ({
      getValues: () => rows.slice(row - 1, row - 1 + n).map((r) => [r[0]]),
    }),
  };
  const sandbox = {
    JSON,
    Date,
    Math,
    String,
    Number,
    Array,
    Object,
    RegExp,
    Utilities: {
      newBlob: (s: string) => ({ getBytes: () => [...Buffer.from(s, 'utf8')] }),
      computeDigest: (_a: unknown, s: string) =>
        [...createHash('sha256').update(s, 'utf8').digest()].map((b) => (b > 127 ? b - 256 : b)),
      DigestAlgorithm: { SHA_256: 'SHA_256' },
      Charset: { UTF_8: 'UTF_8' },
    },
    ContentService: {
      MimeType: { JSON: 'JSON' },
      createTextOutput: (t: string) => ({
        text: t,
        setMimeType() {
          return this;
        },
      }),
    },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    CacheService: {
      getScriptCache: () => ({
        get: (k: string) => cache.get(k) ?? null,
        put: (k: string, v: string) => void cache.set(k, v),
      }),
    },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k: string) => props[k] ?? null }) },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: () => sheet, insertSheet: () => sheet }) },
    MailApp: { sendEmail: (...a: string[]) => void mails.push(a) },
  };
  vm.createContext(sandbox);
  vm.runInContext(
    readFileSync(new URL('../../integrations/google-apps-script/Code.gs', import.meta.url), 'utf8'),
    sandbox,
  );
  const post = (body: string) =>
    JSON.parse(
      (vm.runInContext('doPost', sandbox) as (e: unknown) => { text: string })({ postData: { contents: body } }).text,
    ) as Record<string, unknown>;
  return { post, rows, mails };
}

const rec = buildReport({
  id: 'rep-00001',
  kind: 'general',
  category: 'audio',
  now: Date.UTC(2026, 11, 17),
  language: 'es',
  appVersion: '0.1.0',
  contentVersion: 'demo',
  comment: '=HYPERLINK("x")',
});
const body = payloadText(rec as NonNullable<typeof rec>);
const hash = createHash('sha256').update(body, 'utf8').digest('hex');

describe('receptor de Google Apps Script (S45-R06)', () => {
  it('guarda la fila, devuelve un acuse que la app verifica y avisa al administrador', () => {
    const s = setup({ ADMIN_EMAIL: 'admin@example.com' });
    const ack = s.post(body);
    expect(ack).toMatchObject({ ok: true, id: 'rep-00001', hash, duplicate: false });
    expect(verifyAck('cors', JSON.stringify(ack), { id: 'rep-00001', hash }).ok).toBe(true);
    expect(s.rows).toHaveLength(2); // cabecera + fila
    expect(s.mails).toHaveLength(1);
  });

  it('neutraliza fórmulas en la hoja', () => {
    const s = setup();
    s.post(body);
    expect(s.rows[1]).toContain('\'=HYPERLINK("x")');
  });

  it('es idempotente: reenviar el mismo reporte no duplica la fila ni el correo, pero sí confirma', () => {
    const s = setup({ ADMIN_EMAIL: 'admin@example.com' });
    s.post(body);
    const again = s.post(body);
    expect(again).toMatchObject({ ok: true, duplicate: true, hash });
    expect(s.rows).toHaveLength(2);
    expect(s.mails).toHaveLength(1);
  });

  it('rechaza cuerpos vacíos, no JSON, demasiado grandes y datos inválidos, sin guardar nada', () => {
    const s = setup();
    expect(s.post('')).toMatchObject({ ok: false, error: 'empty' });
    expect(s.post('<html>')).toMatchObject({ ok: false, error: 'invalid_json' });
    expect(s.post('x'.repeat(9000))).toMatchObject({ ok: false, error: 'too_large' });
    expect(s.post(JSON.stringify({ ...JSON.parse(body), id: '../x' }))).toMatchObject({
      ok: false,
      error: 'invalid_id',
    });
    expect(s.post(JSON.stringify({ ...JSON.parse(body), kind: 'otro' }))).toMatchObject({
      ok: false,
      error: 'invalid_kind',
    });
    expect(s.post(JSON.stringify({ ...JSON.parse(body), comment: 'x'.repeat(2000) }))).toMatchObject({
      ok: false,
      error: 'invalid_comment',
    });
    expect(s.rows).toHaveLength(0);
  });

  it('limita el ritmo de envíos', () => {
    const s = setup();
    let limited = false;
    for (let i = 0; i < 40; i++) {
      const id = `rep-${String(i).padStart(5, '0')}`;
      const r = s.post(JSON.stringify({ ...JSON.parse(body), id }));
      if (r.error === 'rate_limited') limited = true;
    }
    expect(limited).toBe(true);
  });
});
