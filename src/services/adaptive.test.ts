import { beforeEach, describe, expect, it } from 'vitest';
import { flatLessons } from '../content/index.ts';
import { db } from '../database/db.ts';
import type { Clock } from '../engines/clock.ts';
import { deleteAllData } from './backup.ts';
import {
  DURATIONS,
  gradableRefs,
  noteAnswer,
  questionsFor,
  recordSimulation,
  selectForPractice,
  snapshot,
} from './adaptive.ts';
import { completeLesson, currentExercise, startOrResume, submitAnswer } from './lessonSession.ts';
import { correctAnswer, wrongAnswer } from './testHelpers.ts';

let t = Date.UTC(2026, 11, 16, 18);
const clock: Clock = { now: () => (t += 1000), timeZone: () => 'America/Los_Angeles' };
const ctx = { stateId: 'CA' };
const lesson = flatLessons[0]!.lesson.id;

beforeEach(async () => {
  await deleteAllData();
});

async function play(right: boolean) {
  const { attempt } = await startOrResume(lesson, ctx, clock, { tts: false, asr: false });
  let a = attempt;
  for (let i = 0; i < 30; i++) {
    const cur = currentExercise(a);
    if (!cur) break;
    const ans = right ? correctAnswer(cur.exercise) : wrongAnswer(cur.exercise);
    const out = await submitAnswer(a.id, cur.exercise.id, ans, `k:${a.id}:${i}`, ctx, clock);
    a = out.attempt;
    if (out.finished) break;
  }
  await completeLesson(a.id, clock);
}

describe('registro de aprendizaje adaptativo (F5)', () => {
  it('cada respuesta de una lección actualiza la ficha de su pregunta', async () => {
    await play(true);
    const rows = await db.questionStats.toArray();
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) {
      expect(r.appearances).toBeGreaterThan(0);
      expect(r.card.due).not.toBeNull();
      expect(r.category).toBeTruthy();
    }
  });
  it('los errores reprograman pronto y quedan en la cola de errores', async () => {
    await play(false);
    const snap = await snapshot(gradableRefs(ctx), clock);
    expect(snap.queues.errors.length).toBeGreaterThan(0);
    const row = (await db.questionStats.toArray())[0]!;
    expect(row.errors).toBeGreaterThan(0);
    expect(row.card.state).toMatch(/learning|relearning/);
  });
  it('un error técnico o una respuesta no evaluable no deja rastro', async () => {
    const id = gradableRefs(ctx)[0]!.id;
    await noteAnswer({ questionId: id, kind: 'free_written', outcome: 'technical_error' }, clock);
    await noteAnswer({ questionId: id, kind: 'free_written', outcome: 'not_evaluable' }, clock);
    expect(await db.questionStats.count()).toBe(0);
  });
  it('sin práctica no hay estimación y no se inventan habilidades', async () => {
    const snap = await snapshot(gradableRefs(ctx), clock);
    expect(snap.readiness.overall).toBeNull();
    expect(snap.readiness.components.every((c) => c.score === null)).toBe(true);
    expect(snap.queues.new.length).toBe(snap.poolSize);
    expect(snap.queues.due).toEqual([]);
  });
  it('el repaso solo contiene lo ya estudiado, nunca contenido nuevo (S27-R03)', async () => {
    const id = gradableRefs(ctx)[0]!.id;
    await noteAnswer({ questionId: id, kind: 'free_written', outcome: 'incorrect' }, clock);
    t += 3600_000; // pasan 10 minutos: vence
    const snap = await snapshot(gradableRefs(ctx), clock);
    const review = selectForPractice('review', gradableRefs(ctx), snap, { count: 10, seed: 's' });
    expect(review.map((q) => q.id)).toEqual([id]);
    const nuevo = selectForPractice('new', gradableRefs(ctx), snap, { count: 3, seed: 's' });
    expect(nuevo.some((q) => q.id === id)).toBe(false);
  });
  it('un simulacro oficial entra en la preparación; datos de XP no la cambian', async () => {
    await recordSimulation(
      { versionId: 'x', study6520: false, correct: 9, incorrect: 1, passed: true, official: true },
      clock,
    );
    const before = await snapshot(gradableRefs(ctx), clock);
    expect(before.readiness.components.find((c) => c.component === 'simulations')?.score).toBe(90);
    await db.xpLedger.add({
      id: 'xp',
      idempotencyKey: 'xp',
      profileId: 'local',
      source: 'bonus',
      amount: 99999,
      reason: 't',
      occurredAt: 1,
      localDate: '2026-12-16',
      sourceRef: 'x',
    });
    const after = await snapshot(gradableRefs(ctx), clock);
    expect(after.readiness).toEqual(before.readiness);
  });

  it('aleatorio y por tema son reproducibles con semilla y no repiten preguntas', async () => {
    const pool = gradableRefs(ctx);
    const snap = await snapshot(pool, clock);
    const a = selectForPractice('random', pool, snap, { count: 8, seed: 'x' }).map((q) => q.id);
    const b = selectForPractice('random', pool, snap, { count: 8, seed: 'x' }).map((q) => q.id);
    const c = selectForPractice('random', pool, snap, { count: 8, seed: 'y' }).map((q) => q.id);
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
    expect(new Set(a).size).toBe(a.length);
    const category = pool[0]!.category;
    const topic = selectForPractice('topic', pool, snap, { count: 50, seed: 'x', category });
    expect(topic.length).toBeGreaterThan(0);
    expect(topic.every((q) => q.category === category)).toBe(true);
    expect(selectForPractice('topic', pool, snap, { count: 5, seed: 'x', category: 'no-existe' })).toEqual([]);
  });

  it('«pendientes» solo contiene lo vencido y la duración fija el número de preguntas', async () => {
    const pool = gradableRefs(ctx);
    const snap = await snapshot(pool, clock);
    expect(selectForPractice('due', pool, snap, { count: 10, seed: 's' })).toEqual([]);
    expect(DURATIONS.map(questionsFor)).toEqual([3, 8, 15, 23]);
  });

  it('una pista pedida en la lección se guarda y baja la valoración sin quitar XP', async () => {
    const { attempt } = await startOrResume(lesson, ctx, clock, { tts: false, asr: false });
    const cur = currentExercise(attempt)!;
    const out = await submitAnswer(attempt.id, cur.exercise.id, correctAnswer(cur.exercise), 'k:hint', ctx, clock, 2);
    expect(out.result.outcome).toBe('correct');
    expect((await db.exerciseAttempts.get('k:hint'))?.hints).toBe(2);
    const row = (await db.questionStats.toArray()).find((r) => r.questionId === cur.exercise.questionId)!;
    expect(row.hintsUsed).toBe(2);
    // Sin pistas no se escribe el campo.
    const next = currentExercise(out.attempt)!;
    await submitAnswer(out.attempt.id, next.exercise.id, correctAnswer(next.exercise), 'k:nohint', ctx, clock);
    expect((await db.exerciseAttempts.get('k:nohint'))?.hints).toBeUndefined();
  });
});
