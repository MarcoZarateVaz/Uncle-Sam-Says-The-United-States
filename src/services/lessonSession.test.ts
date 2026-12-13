import { beforeEach, describe, expect, it } from 'vitest';
import { db, LOCAL_PROFILE_ID } from '../database/db.ts';
import type { Clock } from '../engines/clock.ts';
import { correctAnswer, wrongAnswer } from './testHelpers.ts';
import { completeLesson, currentExercise, startOrResume, submitAnswer, summarize } from './lessonSession.ts';
import { backupFileName, deleteAllData, exportBackup, importBackup } from './backup.ts';
import { flatLessons } from '../content/index.ts';

const ctx = { stateId: 'CA' };
let t = Date.UTC(2026, 11, 13, 18, 0, 0);
const clock: Clock = { now: () => (t += 1000), timeZone: () => 'America/Los_Angeles' };

const lessonId = flatLessons[0]!.lesson.id;

beforeEach(async () => {
  await deleteAllData();
});

describe('sesión de lección', () => {
  it('reanuda el mismo intento si la lección no terminó', async () => {
    const a = await startOrResume(lessonId, ctx, clock);
    const ex = currentExercise(a.attempt)!.exercise;
    await submitAnswer(a.attempt.id, ex.id, correctAnswer(ex), 'k1', ctx, clock);
    const b = await startOrResume(lessonId, ctx, clock);
    expect(b.attempt.id).toBe(a.attempt.id);
    expect(b.resumed).toBe(true);
    expect(b.attempt.position).toBe(1);
  });

  it('no registra dos veces la misma respuesta (idempotencia)', async () => {
    const { attempt } = await startOrResume(lessonId, ctx, clock);
    const ex = currentExercise(attempt)!.exercise;
    await submitAnswer(attempt.id, ex.id, correctAnswer(ex), 'same', ctx, clock);
    const again = await submitAnswer(attempt.id, ex.id, correctAnswer(ex), 'same', ctx, clock);
    expect(again.advanced).toBe(false);
    expect(await db.exerciseAttempts.count()).toBe(1);
    expect((await db.lessonAttempts.get(attempt.id))!.position).toBe(1);
  });

  it('un error vuelve una sola vez y no cuenta dos veces en la precisión', async () => {
    let { attempt } = await startOrResume(lessonId, ctx, clock);
    const total = attempt.queue.length;
    let n = 0;
    for (let cur = currentExercise(attempt); cur; cur = currentExercise(attempt)) {
      const first = n === 0;
      const ans =
        first || cur.retry
          ? cur.retry
            ? correctAnswer(cur.exercise)
            : wrongAnswer(cur.exercise)
          : correctAnswer(cur.exercise);
      const out = await submitAnswer(attempt.id, cur.exercise.id, ans, `k${n++}`, ctx, clock);
      attempt = out.attempt;
    }
    expect(attempt.queue.length).toBe(total + 1);
    const summary = await completeLesson(attempt.id, clock);
    expect(summary.errors).toBe(1);
    expect(summary.correct).toBe(summary.evaluable - 1);
    const progress = await db.userProgress.get([LOCAL_PROFILE_ID, lessonId]);
    expect(progress?.completedCount).toBe(1);
    expect(progress?.status).toBe('completed');
    expect(await db.studyDays.get('2026-12-13')).toBeTruthy();
  });

  it('completar dos veces no duplica el progreso', async () => {
    let { attempt } = await startOrResume(lessonId, ctx, clock);
    let n = 0;
    for (let cur = currentExercise(attempt); cur; cur = currentExercise(attempt)) {
      attempt = (await submitAnswer(attempt.id, cur.exercise.id, correctAnswer(cur.exercise), `c${n++}`, ctx, clock))
        .attempt;
    }
    await completeLesson(attempt.id, clock);
    await completeLesson(attempt.id, clock);
    expect((await db.userProgress.get([LOCAL_PROFILE_ID, lessonId]))?.completedCount).toBe(1);
    expect((await summarize(attempt.id))?.accuracy).toBe(1);
  });
});

describe('copia de seguridad', () => {
  it('exporta, borra y restaura los mismos datos', async () => {
    await startOrResume(lessonId, ctx, clock);
    const backup = await exportBackup(clock);
    await deleteAllData();
    expect(await db.lessonAttempts.count()).toBe(0);
    const res = await importBackup(JSON.stringify(backup));
    expect(res).toEqual({ ok: true });
    expect(await db.lessonAttempts.count()).toBe(1);
    expect(backupFileName(Date.UTC(2026, 11, 13))).toBe('uncle-sam-says-backup-2026-12-13.json');
  });

  it('rechaza un archivo alterado sin cambiar nada', async () => {
    await startOrResume(lessonId, ctx, clock);
    const backup = await exportBackup(clock);
    backup.tables.studyDays.push({ localDate: '2020-01-01' });
    expect(await importBackup(JSON.stringify(backup))).toEqual({ ok: false, reason: 'checksum' });
    expect(await importBackup('no es json')).toEqual({ ok: false, reason: 'invalid_json' });
    expect(await importBackup('{"format":"otro"}')).toEqual({ ok: false, reason: 'invalid_format' });
    expect(await db.lessonAttempts.count()).toBe(1);
    expect(await db.studyDays.count()).toBe(0);
  });
});
