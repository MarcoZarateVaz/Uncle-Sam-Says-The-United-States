import { describe, expect, it } from 'vitest';
import { isEndpoint } from '../../config/reports.ts';
import { buildReport } from './reports.ts';
import { MAX_PAYLOAD_BYTES, payloadBytes, payloadText, verifyAck } from './transport.ts';

const r = buildReport({
  id: 'abc12345',
  kind: 'exercise',
  category: 'outdated',
  now: Date.UTC(2026, 11, 17),
  language: 'es',
  appVersion: '0.1.0',
  contentVersion: 'demo',
  userAnswer: 'respuesta',
  comment: 'hola',
});
const exp = { id: 'abc12345', hash: 'deadbeef' };

describe('transporte de reportes (S45-R06/R07)', () => {
  it('el cuerpo lleva solo campos del reporte, con orden fijo y sin audio ni estado local', () => {
    const obj = JSON.parse(payloadText(r as NonNullable<typeof r>)) as Record<string, unknown>;
    expect(Object.keys(obj)).toEqual([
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
    ]);
    expect(obj.createdAt).toBe('2026-12-17T00:00:00.000Z');
    expect(payloadBytes(payloadText(r as NonNullable<typeof r>))).toBeLessThan(MAX_PAYLOAD_BYTES);
  });

  it('solo un JSON con ok, el mismo id y el mismo resumen es una recepción', () => {
    const good = JSON.stringify({ ok: true, id: 'abc12345', hash: 'DEADBEEF', duplicate: true, receivedAt: 5 });
    expect(verifyAck('cors', good, exp)).toEqual({ ok: true, duplicate: true, receivedAt: 5 });
  });

  it('una respuesta opaca, que no es JSON, rechazada, de otro id o con otro resumen no confirma', () => {
    expect(verifyAck('opaque', '', exp)).toMatchObject({ ok: false, reason: 'opaque' });
    expect(verifyAck('cors', '<html>', exp)).toMatchObject({ ok: false, reason: 'not_json' });
    expect(verifyAck('cors', '7', exp)).toMatchObject({ ok: false, reason: 'invalid' });
    expect(verifyAck('cors', '{"ok":false,"error":"too_large"}', exp)).toMatchObject({
      ok: false,
      reason: 'rejected',
      detail: 'too_large',
    });
    expect(verifyAck('cors', '{"ok":true,"id":"otro","hash":"deadbeef"}', exp)).toMatchObject({
      reason: 'id_mismatch',
    });
    expect(verifyAck('cors', '{"ok":true,"id":"abc12345","hash":"00"}', exp)).toMatchObject({
      reason: 'hash_mismatch',
    });
    expect(verifyAck('cors', '{"ok":true,"id":"abc12345"}', exp)).toMatchObject({ reason: 'hash_mismatch' });
  });

  it('solo se acepta un endpoint de Apps Script en https', () => {
    expect(isEndpoint('https://script.google.com/macros/s/AKfycbxAAAAAAAAAAAAAAAA/exec')).toBe(true);
    for (const bad of [
      '',
      'http://script.google.com/macros/s/AKfycbxAAAAAAAAAAAAAAAA/exec',
      'https://evil.example/macros/s/AKfycbxAAAAAAAAAAAAAAAA/exec',
      'https://script.google.com/macros/s/x/exec',
      undefined,
    ])
      expect(isEndpoint(bad)).toBe(false);
  });
});
