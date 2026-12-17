import { db } from '../database/db.ts';
import type { Clock } from '../engines/clock.ts';
import { backoffMs, type ReportRecord } from '../engines/reports/reports.ts';
import { MAX_PAYLOAD_BYTES, payloadBytes, payloadText, verifyAck } from '../engines/reports/transport.ts';
import { REPORTS_ENDPOINT } from '../config/reports.ts';
import { systemClock } from './clock.ts';
import { moveTo } from './reports.ts';

export interface SyncDeps {
  endpoint: string | null;
  fetchFn: typeof fetch;
  clock: Clock;
  timeoutMs: number;
}

const defaults = (): SyncDeps => ({
  endpoint: REPORTS_ENDPOINT,
  fetchFn: (...a) => fetch(...a),
  clock: systemClock,
  timeoutMs: 15_000,
});

export async function sha256Hex(text: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Registra el fallo y programa el siguiente intento con espera progresiva. */
async function fail(r: ReportRecord, error: string, d: SyncDeps): Promise<void> {
  const attempts = r.attempts + 1;
  await moveTo(r.id, 'failed', d.clock, { lastError: error, attempts });
  await moveTo(r.id, 'retry_scheduled', d.clock, { nextAttemptAt: d.clock.now() + backoffMs(attempts) });
}

/**
 * Envía un reporte pendiente. Solo pasa a «confirmado» con un acuse verificado (mismo id y mismo SHA-256 del cuerpo):
 * haber iniciado la petición, o una respuesta opaca, nunca bastan (S45-R07).
 */
export async function sendReport(id: string, deps: Partial<SyncDeps> = {}): Promise<'confirmed' | 'retry' | 'skipped'> {
  const d = { ...defaults(), ...deps };
  const r = (await db.reports.get(id)) as ReportRecord | undefined;
  if (!d.endpoint || !r || (r.status !== 'pending' && r.status !== 'retry_scheduled' && r.status !== 'failed'))
    return 'skipped';
  const body = payloadText(r);
  if (!(await moveTo(r.id, 'sending', d.clock))) return 'skipped';
  if (payloadBytes(body) > MAX_PAYLOAD_BYTES) {
    await fail({ ...r, status: 'sending' }, 'too_large', d);
    return 'retry';
  }
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), d.timeoutMs);
  try {
    // text/plain evita la comprobación previa de CORS (Apps Script no responde OPTIONS).
    const res = await d.fetchFn(d.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body,
      credentials: 'omit',
      redirect: 'follow',
      signal: ctl.signal,
    });
    const ack = verifyAck(res.type, res.type === 'opaque' ? '' : await res.text(), {
      id: r.id,
      hash: await sha256Hex(body),
    });
    if (ack.ok) {
      await moveTo(r.id, 'confirmed', d.clock, { lastError: null, attempts: r.attempts + 1, nextAttemptAt: null });
      return 'confirmed';
    }
    await fail({ ...r, status: 'sending' }, ack.detail ? `${ack.reason}:${ack.detail}` : ack.reason, d);
    return 'retry';
  } catch (e) {
    await fail(
      { ...r, status: 'sending' },
      e instanceof DOMException && e.name === 'AbortError' ? 'timeout' : 'network',
      d,
    );
    return 'retry';
  } finally {
    clearTimeout(timer);
  }
}

/** Envía los reportes pendientes cuyo reintento ya toca, uno tras otro. Sin endpoint o sin conexión no hace nada. */
export async function syncPending(deps: Partial<SyncDeps> = {}): Promise<{ confirmed: number; retry: number }> {
  const d = { ...defaults(), ...deps };
  const out = { confirmed: 0, retry: 0 };
  if (!d.endpoint || (typeof navigator !== 'undefined' && navigator.onLine === false && !deps.fetchFn)) return out;
  const now = d.clock.now();
  const rows = (await db.reports.where('status').anyOf('pending', 'retry_scheduled').toArray()) as ReportRecord[];
  for (const r of rows) {
    if (r.status === 'retry_scheduled' && (r.nextAttemptAt ?? 0) > now) continue;
    const res = await sendReport(r.id, d);
    if (res === 'confirmed') out.confirmed++;
    else if (res === 'retry') out.retry++;
  }
  return out;
}
