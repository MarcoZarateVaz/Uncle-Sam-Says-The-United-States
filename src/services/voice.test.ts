import { beforeEach, describe, expect, it } from 'vitest';
import { flatLessons } from '../content/index.ts';
import { db, LOCAL_PROFILE_ID } from '../database/db.ts';
import type { Clock } from '../engines/clock.ts';
import { isAudioKind } from '../engines/learning/exercises.ts';
import { deleteAllData } from './backup.ts';
import { completeLesson, currentExercise, startOrResume, submitAnswer } from './lessonSession.ts';
import { correctAnswer, wrongAnswer } from './testHelpers.ts';
import { cancelSpeech, listen, setVoiceProviders, speak, voiceStatus } from './voice.ts';
import type { SpeechRecognitionProvider, TextToSpeechProvider, VoiceInfo } from '../adapters/speech/types.ts';
import { detectVoiceCapabilities } from '../adapters/speech/capabilities.ts';

let t = Date.UTC(2026, 11, 13, 18);
const clock: Clock = { now: () => (t += 1000), timeZone: () => 'America/Los_Angeles' };
const voiceLesson = flatLessons.find((l) => l.lesson.id === 'lesson.welcome.3')!.lesson.id;
const ctx = { stateId: 'CA', locale: 'es' as const };

beforeEach(async () => {
  await deleteAllData();
});

describe('formatos de voz en lecciones (S19, S24)', () => {
  it('con voz y micrófono genera formatos de audio', async () => {
    const { attempt } = await startOrResume(voiceLesson, ctx, clock, { tts: true, asr: true });
    expect(attempt.exercises.every((e) => isAudioKind(e.kind))).toBe(true);
  });
  it('sin capacidades cae a formatos escritos y nunca deja la lección vacía', async () => {
    const { attempt } = await startOrResume(voiceLesson, { stateId: 'CA' }, clock, { tts: false, asr: false });
    expect(attempt.exercises.length).toBeGreaterThan(0);
    expect(attempt.exercises.some((e) => isAudioKind(e.kind))).toBe(false);
  });
  it('sin micrófono no aparece ningún formato oral', async () => {
    const { attempt } = await startOrResume(voiceLesson, ctx, clock, { tts: true, asr: false });
    expect(attempt.exercises.some((e) => ['speak_answer', 'read_aloud', 'listen_repeat'].includes(e.kind))).toBe(false);
  });
});

describe('V08 · práctica sin penalización', () => {
  it('saltar un ejercicio oral por falta de voz no cuenta como error y no vuelve a la cola', async () => {
    let { attempt } = await startOrResume(voiceLesson, ctx, clock, { tts: true, asr: true });
    let n = 0;
    let skipped = 0;
    for (let cur = currentExercise(attempt); cur; cur = currentExercise(attempt)) {
      const oral = cur.exercise.kind === 'read_aloud' || cur.exercise.kind === 'listen_repeat';
      const ans =
        oral && !cur.retry ? ({ kind: 'skip', reason: 'speech_unavailable' } as const) : correctAnswer(cur.exercise);
      if (oral) skipped++;
      const out = await submitAnswer(attempt.id, cur.exercise.id, ans, `v${n++}`, ctx, clock);
      if (oral) {
        expect(out.result.outcome).toBe('not_evaluable');
        expect(out.requeued).toBe(false);
      }
      attempt = out.attempt;
    }
    const s = await completeLesson(attempt.id, clock);
    expect(s.errors).toBe(0);
    expect(s.notCounted).toBe(skipped);
  });
  it('una lectura con una palabra distinta es parcial y alimenta el vocabulario oral', async () => {
    let { attempt } = await startOrResume(voiceLesson, ctx, clock, { tts: true, asr: true });
    let n = 0;
    for (let cur = currentExercise(attempt); cur; cur = currentExercise(attempt)) {
      const ex = cur.exercise;
      const ans =
        (ex.kind === 'read_aloud' || ex.kind === 'listen_repeat') && !cur.retry
          ? ({ kind: 'speech', transcript: ex.target.replace(/capital/i, 'capitol'), confidence: 0.9 } as const)
          : correctAnswer(ex);
      attempt = (await submitAnswer(attempt.id, ex.id, ans, `p${n++}`, ctx, clock)).attempt;
    }
    const oral = await db.exerciseAttempts
      .filter((a) => (a.kind === 'read_aloud' || a.kind === 'listen_repeat') && !a.retry)
      .toArray();
    for (const a of oral) expect(['correct', 'partial']).toContain(a.outcome);
    const words = await db.vocabulary.toArray();
    expect(words.length).toBeGreaterThan(0);
    // Ninguna palabra queda dominada tras una sola lección (S25).
    expect(words.some((w) => w.state === 'mastered')).toBe(false);
  });
  it('responder mal un dictado y repasarlo conserva el historial anterior', async () => {
    let { attempt } = await startOrResume(voiceLesson, ctx, clock, { tts: true, asr: false });
    let n = 0;
    let first = true;
    for (let cur = currentExercise(attempt); cur; cur = currentExercise(attempt)) {
      const ans = first ? wrongAnswer(cur.exercise) : correctAnswer(cur.exercise);
      first = false;
      attempt = (await submitAnswer(attempt.id, cur.exercise.id, ans, `d${n++}`, ctx, clock)).attempt;
    }
    const s = await completeLesson(attempt.id, clock);
    expect(s.errors).toBe(1);
    const progress = await db.userProgress.get([LOCAL_PROFILE_ID, voiceLesson]);
    expect(progress?.lastAccuracy).toBe(s.accuracy);
  });
});

describe('coordinador de voz (S23)', () => {
  it('cola de síntesis, cancelación y exclusión mutua con el micrófono', async () => {
    const spoken: string[] = [];
    const fake: TextToSpeechProvider = {
      id: 'fake',
      isSupported: () => true,
      voices: () => [],
      speak: (text, _o, done) => {
        spoken.push(text);
        setTimeout(() => done(true), 5);
      },
      cancel: () => undefined,
      pause: () => undefined,
      resume: () => undefined,
    };
    setVoiceProviders({
      tts: fake,
      asr: {
        id: 'fake',
        isSupported: () => true,
        start: (_o, h) => (queueMicrotask(() => h.onStart?.()), { stop: () => h.onEnd(), abort: () => h.onEnd() }),
      },
    });
    await Promise.all([speak('one'), speak('two')]);
    expect(spoken).toEqual(['one', 'two']);
    const pending = speak('three');
    cancelSpeech();
    expect(await pending).toBe(false);
    const session = listen({ onResult: () => undefined, onError: () => undefined, onEnd: () => undefined });
    expect(voiceStatus().listening).toBe(true);
    expect(await speak('while listening')).toBe(false);
    session.stop();
    expect(voiceStatus().listening).toBe(false);
  });
});

describe('Detección de capacidades (S24-R03)', () => {
  const asr = (ok: boolean): SpeechRecognitionProvider => ({
    id: 'fake',
    isSupported: () => ok,
    start: () => ({ stop() {}, abort() {} }),
  });
  const tts = (voices: VoiceInfo[]): TextToSpeechProvider => ({
    id: 'fake',
    isSupported: () => true,
    voices: () => voices,
    speak: (_t, _o, done) => done(true),
    cancel() {},
    pause() {},
    resume() {},
  });
  const v = (lang: string, name = lang): VoiceInfo => ({ uri: name, name, lang, local: true });

  it('prefiere en-US, cuenta voces por idioma y no depende del nombre del navegador', async () => {
    const caps = await detectVoiceCapabilities(asr(true), tts([v('en-GB'), v('en-US'), v('es-MX'), v('es-ES')]), 0);
    expect(caps.tts).toBe(true);
    expect(caps.englishVoices.map((x) => x.lang)).toEqual(['en-US']);
    expect(caps.voicesByLang.es).toBe(2);
    expect(caps.asr).toBe(true);
  });

  it('sin voces en inglés no hay síntesis aunque la API exista', async () => {
    const caps = await detectVoiceCapabilities(asr(false), tts([v('es-ES')]), 0);
    expect(caps.tts).toBe(false);
    expect(caps.asr).toBe(false);
  });
});
