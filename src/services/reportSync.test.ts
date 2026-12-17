import { beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../database/db.ts';
import type { Clock } from '../engines/clock.ts';
import { payloadText } from '../engines/reports/transport.ts';
import { deleteAllData } from './backup.ts';
import { createDraft, submitReport } from './reports.ts';
import { sendReport, sha256Hex, syncPending } from './reportSync.ts';

let t = Date.UTC(2026, 11, 17, 15);
const clock: Clock = { now: () => (t += 1000), timeZone: () => 'America/Los_Angeles' };
const endpoint = 'https://script.google.com/macros/s/AKfycbxAAAAAAAAAAAAAAAA/exec';

async function pending(comment = 'x') {
  const r = await createDraft({ kind: 'general', category: 'audio', language: 'es', comment }, clock);
  await submitReport(r?.id ?? '', clock);
  return r?.id ?? '';
}
const res = (body: unknown, type: ResponseType = 'cors') =>
  ({ type, text: async () => (typeof body === 'string' ? body : JSON.stringify(body)) }) as unknown as Response;

beforeEach(async () => {
  await deleteAllData();
});

describe('envío de reportes con acuse verificable (S45-R06/R07)', () => {
  it('confirma solo con el id y el resumen exactos del cuerpo enviado', async () => {
    const id = await pending();
    let sent = '';
    const fetchFn = vi.fn(async (_u: RequestInfo | URL, init?: RequestInit) => {
      sent = String(init?.body);
      return res({ ok: true, id, hash: await sha256Hex(sent), duplicate: false, receivedAt: 1 });
    }) as unknown as typeof fetch;
    expect(await sendReport(id, { endpoint, fetchFn, clock })).toBe('confirmed');
    const row = await db.reports.get(id);
    expect(row?.status).toBe('confirmed');
    expect(sent).toBe(payloadText(row as never));
    const init = (fetchFn as unknown as ReturnType<typeof vi.fn>).mock.calls[0]?.[1] as RequestInit;
    expect((init.headers as Record<string, string>)['Content-Type']).toMatch(/^text\/plain/);
    expect(init.credentials).toBe('omit');
  });

  it('una respuesta opaca o con otro resumen deja el reporte para reintentar, nunca confirmado', async () => {
    const id = await pending();
    expect(
      await sendReport(id, { endpoint, fetchFn: (async () => res('', 'opaque')) as unknown as typeof fetch, clock }),
    ).toBe('retry');
    let row = await db.reports.get(id);
    expect(row?.status).toBe('retry_scheduled');
    expect(row?.lastError).toBe('opaque');
    expect(row?.nextAttemptAt).toBeGreaterThan(clock.now());
    // Reintento antes de tiempo: no se envía.
    const spy = vi.fn();
    expect(await syncPending({ endpoint, fetchFn: spy as unknown as typeof fetch, clock })).toEqual({
      confirmed: 0,
      retry: 0,
    });
    expect(spy).not.toHaveBeenCalled();
    // Llegada la hora, un resumen distinto sigue sin confirmar y la espera crece.
    t += 3_600_000;
    const wrong = (async () => res({ ok: true, id, hash: '00' })) as unknown as typeof fetch;
    expect(await syncPending({ endpoint, fetchFn: wrong, clock })).toEqual({ confirmed: 0, retry: 1 });
    row = await db.reports.get(id);
    expect(row?.status).toBe('retry_scheduled');
    expect(row?.lastError).toBe('hash_mismatch');
    expect(row?.attempts).toBe(2);
  });

  it('un fallo de red se reintenta con espera progresiva y luego se confirma', async () => {
    const id = await pending();
    const down = (async () => {
      throw new TypeError('offline');
    }) as unknown as typeof fetch;
    expect(await sendReport(id, { endpoint, fetchFn: down, clock })).toBe('retry');
    expect((await db.reports.get(id))?.lastError).toBe('network');
    t += 3_600_000;
    const ok = (async (_u: unknown, init?: RequestInit) =>
      res({ ok: true, id, hash: await sha256Hex(String(init?.body)) })) as unknown as typeof fetch;
    expect(await syncPending({ endpoint, fetchFn: ok, clock })).toEqual({ confirmed: 1, retry: 0 });
    expect((await db.reports.get(id))?.status).toBe('confirmed');
  });

  it('no envía sin endpoint, ni un cuerpo demasiado grande', async () => {
    const id = await pending();
    const spy = vi.fn();
    expect(await sendReport(id, { endpoint: null, fetchFn: spy as unknown as typeof fetch, clock })).toBe('skipped');
    expect(spy).not.toHaveBeenCalled();
    expect((await db.reports.get(id))?.status).toBe('pending');
    const big = await pending();
    const row = await db.reports.get(big);
    await db.reports.put({
      ...row!,
      question: 'é'.repeat(500),
      userAnswer: 'é'.repeat(500),
      transcript: 'é'.repeat(500),
      comment: 'é'.repeat(1000),
      acceptedAnswers: [
        'é'.repeat(200),
        'é'.repeat(200),
        'é'.repeat(200),
        'é'.repeat(200),
        'é'.repeat(200),
        'é'.repeat(200),
        'é'.repeat(200),
        'é'.repeat(200),
      ],
    });
    expect(await sendReport(big, { endpoint, fetchFn: spy as unknown as typeof fetch, clock })).toBe('retry');
    expect(spy).not.toHaveBeenCalled();
    expect((await db.reports.get(big))?.lastError).toBe('too_large');
  });
});
