import { beforeEach, describe, expect, it } from 'vitest';
import { db, USER_TABLES } from '../database/db.ts';
import type { Clock } from '../engines/clock.ts';
import { deleteAllData } from './backup.ts';
import { createDraft, exportReportsCsv, listReports, moveTo, submitReport } from './reports.ts';

let t = Date.UTC(2026, 11, 17, 15);
const clock: Clock = { now: () => (t += 1000), timeZone: () => 'America/Los_Angeles' };

beforeEach(async () => {
  await deleteAllData();
});

describe('servicio de reportes (S45)', () => {
  it('guarda un borrador, lo deja pendiente y nunca lo da por confirmado sin acuse', async () => {
    const r = await createDraft({ kind: 'general', category: 'no_save', language: 'es', comment: 'No guarda' }, clock);
    expect(r?.status).toBe('draft');
    expect(await submitReport(r?.id ?? '', clock)).toBe(true);
    expect((await db.reports.get(r?.id ?? ''))?.status).toBe('pending');
    // Saltar directamente a «confirmado» no está permitido.
    expect(await moveTo(r?.id ?? '', 'confirmed', clock)).toBe(false);
    expect((await db.reports.get(r?.id ?? ''))?.status).toBe('pending');
  });

  it('rechaza una categoría que no corresponde y no guarda nada', async () => {
    expect(await createDraft({ kind: 'general', category: 'question_wrong', language: 'es' }, clock)).toBeNull();
    expect(await db.reports.count()).toBe(0);
  });

  it('lista del más reciente al más antiguo, filtra y exporta CSV con BOM', async () => {
    await createDraft({ kind: 'general', category: 'audio', language: 'es', comment: 'a' }, clock);
    const b = await createDraft({ kind: 'exercise', category: 'outdated', language: 'es', questionId: 'q1' }, clock);
    await submitReport(b?.id ?? '', clock);
    expect((await listReports({}, clock))[0]?.id).toBe(b?.id);
    expect(await listReports({ status: 'pending' }, clock)).toHaveLength(1);
    const blob = await exportReportsCsv({ kind: 'exercise' }, clock);
    // Blob.text() descarta el BOM al decodificar: se comprueban los bytes.
    const bytes = new Uint8Array(await blob.arrayBuffer());
    expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    const text = await blob.text();
    expect(text.trim().split('\r\n')).toHaveLength(2);
  });

  it('forma parte de los datos de usuario: borrar todo los elimina', async () => {
    expect(USER_TABLES).toContain('reports');
    await createDraft({ kind: 'general', category: 'other', language: 'es' }, clock);
    await deleteAllData();
    expect(await db.reports.count()).toBe(0);
  });
});
