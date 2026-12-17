/**
 * Transporte de reportes (S45-R06, S45-R07). Puro: arma el cuerpo, comprueba el tamaño y verifica el acuse.
 * Un reporte solo se da por recibido si el servidor devuelve el mismo id y el SHA-256 exacto del cuerpo enviado.
 */
import type { ReportRecord } from './reports.ts';

export const MAX_PAYLOAD_BYTES = 8192;

/** Cuerpo exacto que se envía y se resume. Orden fijo; sin datos personales ni audio. */
export function payloadText(r: ReportRecord): string {
  return JSON.stringify({
    id: r.id,
    kind: r.kind,
    category: r.category,
    exerciseId: r.exerciseId,
    questionId: r.questionId,
    examVersion: r.examVersion,
    contentVersion: r.contentVersion,
    appVersion: r.appVersion,
    question: r.question,
    userAnswer: r.userAnswer,
    transcript: r.transcript,
    acceptedAnswers: r.acceptedAnswers.join(' | ') || null,
    outcome: r.outcome,
    language: r.language,
    createdAt: new Date(r.createdAt).toISOString(),
    technical: r.technical || null,
    comment: r.comment || null,
  });
}

export const payloadBytes = (text: string): number => new TextEncoder().encode(text).length;

export type AckFailure = 'opaque' | 'not_json' | 'rejected' | 'id_mismatch' | 'hash_mismatch' | 'invalid';
export type AckResult =
  { ok: true; duplicate: boolean; receivedAt: number | null } | { ok: false; reason: AckFailure; detail?: string };

/**
 * Verifica el acuse. Una respuesta opaca (`no-cors`), que no sea JSON, rechazada o con otro id o resumen **no** es
 * recepción: el reporte sigue pendiente y se reintenta.
 */
export function verifyAck(responseType: string, text: string, expected: { id: string; hash: string }): AckResult {
  if (responseType === 'opaque' || responseType === 'opaqueredirect') return { ok: false, reason: 'opaque' };
  let v: unknown;
  try {
    v = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'not_json' };
  }
  if (typeof v !== 'object' || v === null) return { ok: false, reason: 'invalid' };
  const a = v as Record<string, unknown>;
  if (a.ok !== true)
    return { ok: false, reason: 'rejected', detail: typeof a.error === 'string' ? a.error.slice(0, 60) : undefined };
  if (a.id !== expected.id) return { ok: false, reason: 'id_mismatch' };
  if (typeof a.hash !== 'string' || a.hash.toLowerCase() !== expected.hash)
    return { ok: false, reason: 'hash_mismatch' };
  return {
    ok: true,
    duplicate: a.duplicate === true,
    receivedAt: typeof a.receivedAt === 'number' ? a.receivedAt : null,
  };
}
