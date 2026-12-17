import { course, activeBank } from '../content/index.ts';
import { db } from '../database/db.ts';
import { localDate } from '../engines/clock.ts';
import type { Clock } from '../engines/clock.ts';
import {
  buildReport,
  canMove,
  filterReports,
  toCsv,
  type ReportFilter,
  type ReportInput,
  type ReportRecord,
  type ReportStatus,
} from '../engines/reports/reports.ts';
import { APP_VERSION } from './backup.ts';
import { newId, systemClock } from './clock.ts';

/** Datos técnicos mínimos (S45): modo de visualización y conexión. Sin identificadores del dispositivo. */
export function technicalInfo(): string {
  if (typeof window === 'undefined') return '';
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches ? 'standalone' : 'browser';
  return `${standalone}; ${navigator.onLine ? 'online' : 'offline'}`;
}

type Fields = Omit<ReportInput, 'id' | 'now' | 'appVersion' | 'contentVersion' | 'technical' | 'examVersion'> &
  Partial<Pick<ReportInput, 'technical' | 'examVersion'>>;

/** Guarda un borrador. Devuelve `null` si la categoría no corresponde al tipo. */
export async function createDraft(f: Fields, clock: Clock = systemClock): Promise<ReportRecord | null> {
  const r = buildReport({
    ...f,
    id: newId(),
    now: clock.now(),
    appVersion: APP_VERSION,
    contentVersion: course.contentVersion,
    examVersion: f.examVersion ?? activeBank?.examVersionId ?? null,
    technical: f.technical ?? technicalInfo(),
  });
  if (r) await db.reports.add(r);
  return r;
}

/** Mueve un reporte de estado si la transición está permitida. */
export async function moveTo(
  id: string,
  to: ReportStatus,
  clock: Clock = systemClock,
  patch: Partial<Pick<ReportRecord, 'lastError' | 'nextAttemptAt' | 'attempts'>> = {},
): Promise<boolean> {
  return db.transaction('rw', db.reports, async () => {
    const r = await db.reports.get(id);
    if (!r || !canMove(r.status, to)) return false;
    await db.reports.put({ ...r, ...patch, status: to, updatedAt: clock.now() });
    return true;
  });
}

/**
 * El usuario confirma el envío: queda «pendiente» en el dispositivo. Sin una integración configurada y verificable
 * nunca pasa a «confirmado» (S45-R07): un reporte pendiente se conserva y se puede exportar en CSV.
 */
export const submitReport = (id: string, clock: Clock = systemClock) => moveTo(id, 'pending', clock);

export const editDraftComment = async (id: string, comment: string): Promise<void> => {
  const r = await db.reports.get(id);
  if (r?.status === 'draft') await db.reports.put({ ...r, comment: comment.slice(0, 1000) });
};

export const deleteReport = (id: string) => db.reports.delete(id);

export async function listReports(f: ReportFilter = {}, clock: Clock = systemClock): Promise<ReportRecord[]> {
  const all = (await db.reports.orderBy('createdAt').reverse().toArray()) as ReportRecord[];
  return filterReports(all, f, (ms) => localDate(ms, clock.timeZone()));
}

export async function exportReportsCsv(f: ReportFilter = {}, clock: Clock = systemClock): Promise<Blob> {
  const rows = await listReports(f, clock);
  return new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' });
}

export const csvFileName = (now: number): string =>
  `uncle-sam-says-reportes-${new Date(now).toISOString().slice(0, 10)}.csv`;
