import { gamificationConfig as cfg } from '../config/gamification.ts';
import { db } from '../database/db.ts';

/** Proyecciones ligeras del ledger (invariantes 1 y 2 de DATA_MODEL): siempre la suma, nunca un contador suelto. */
export async function totalXp(): Promise<number> {
  let sum = 0;
  await db.xpLedger.each((r) => (sum += r.amount));
  return sum;
}

export async function coinBalance(): Promise<number> {
  let sum = 0;
  await db.coinLedger.each((r) => (sum += r.amount));
  return sum;
}

export async function protectorStock(): Promise<number> {
  let sum = 0;
  await db.inventoryLedger
    .where('itemId')
    .equals('protector')
    .each((r) => (sum += r.delta));
  return sum;
}

/** Días válidos (actividad mínima configurada, S31) y días protegidos. */
export async function streakInputs(): Promise<{ days: string[]; shielded: string[] }> {
  const days = (await db.studyDays.toArray())
    .filter((d) => d.lessonsCompleted >= cfg.streak.minLessonsPerDay)
    .map((d) => d.localDate);
  const shielded = (await db.streakProtections.toArray()).map((p) => p.localDate);
  return { days, shielded };
}
