import { describe, expect, it } from 'vitest';
import { alignWords, levenshtein } from './align.ts';
import { micReducer, type MicState } from './micState.ts';
import { emptySkills, recordSkill, vocabState, type SkillMap } from '../learning/vocabulary.ts';

describe('alineación de palabras (S22)', () => {
  const phrase = 'The President lives in the White House.';
  it('lives/live se detecta como sustitución parcial y se recomienda practicar', () => {
    const a = alignWords(phrase, 'the president live in the white house', { final: true });
    const lives = a.words.find((w) => w.expected === 'lives');
    expect(lives).toMatchObject({ heard: 'live', state: 'partial' });
    expect(a.matched).toBe(6);
    expect(a.practice).toEqual(['lives']);
  });
  it('omisiones, palabras adicionales y diferencias', () => {
    const a = alignWords(phrase, 'the president really lives in a white house', { final: true });
    expect(a.words.map((w) => w.state)).toEqual([
      'match',
      'match',
      'extra',
      'match',
      'match',
      'different',
      'match',
      'match',
    ]);
    const b = alignWords(phrase, 'the president lives in white house', { final: true });
    expect(b.words.filter((w) => w.state === 'omitted').map((w) => w.expected)).toEqual(['the']);
  });
  it('un resultado parcial deja pendiente lo que aún no se ha dicho y no recomienda nada', () => {
    const a = alignWords(phrase, 'the president', { final: false });
    expect(a.words.slice(2).every((w) => w.state === 'pending')).toBe(true);
    expect(a.practice).toEqual([]);
    expect(a.final).toBe(false);
  });
  it('baja confianza marca las coincidencias como inciertas', () => {
    const a = alignWords('Washington D.C.', 'washington dc', { final: true, confidence: 0.3 });
    expect(a.words[0]?.state).toBe('uncertain');
  });
  it('ignora mayúsculas, puntuación y acentos', () => {
    expect(alignWords('Hello, World!', 'hello world', { final: true }).transcriptionAccuracy).toBe(1);
    expect(levenshtein('kitten', 'sitting')).toBe(3);
  });
});

describe('estados del micrófono (S21)', () => {
  const run = (events: Parameters<typeof micReducer>[1][], from: MicState = 'available') =>
    events.reduce(micReducer, from);
  it('flujo normal: permiso, escucha, proceso y resultado', () => {
    expect(
      run([{ type: 'request' }, { type: 'granted' }, { type: 'start' }, { type: 'speechEnd' }, { type: 'final' }]),
    ).toBe('result');
  });
  it('permiso denegado y no compatible', () => {
    expect(run([{ type: 'request' }, { type: 'denied' }])).toBe('denied');
    expect(run([{ type: 'detect', supported: false }, { type: 'request' }])).toBe('unsupported');
  });
  it('cancelar mientras escucha', () => {
    expect(run([{ type: 'request' }, { type: 'granted' }, { type: 'start' }, { type: 'cancel' }])).toBe('cancelled');
  });
});

describe('vocabulario (S25)', () => {
  const after = (skill: keyof SkillMap, results: boolean[], base = emptySkills()) =>
    results.reduce((s, ok) => ({ ...s, [skill]: recordSkill(s[skill], ok) }), base);
  it('un acierto aislado nunca la deja dominada', () => {
    expect(vocabState(after('speaking', [true]))).toBe('learning');
    expect(vocabState(emptySkills())).toBe('new');
  });
  it('dominio exige dos habilidades dominadas', () => {
    const one = after('listening', [true, true, true, true]);
    expect(vocabState(one)).toBe('competent');
    expect(vocabState(after('writing', [true, true, true], one))).toBe('mastered');
  });
  it('varios errores la marcan para practicar', () => {
    expect(vocabState(after('meaning', [false, false, true]))).toBe('needs_practice');
  });
});
