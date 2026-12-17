import { describe, expect, it } from 'vitest';
import { createRandom } from '../random.ts';
import sentencesJson from './sentences.data.json';
import {
  buildPlan,
  civicsDecided,
  hintFor,
  MODES,
  MODE_IDS,
  summarize,
  type CivicsPick,
  type ItemResult,
  type Sentences,
} from './interview.ts';

const sentences = sentencesJson as unknown as Sentences;
const civics: CivicsPick[] = Array.from({ length: 25 }, (_, i) => ({
  id: `q${i}`,
  text: `Question ${i}?`,
  category: i % 2 ? 'Government' : 'History',
  concepts: [{ id: `c${i}`, answers: [`answer ${i}`] }],
  requiredCount: 1,
}));
const plan = (mode: (typeof MODE_IDS)[number], officialAsked = 10) =>
  buildPlan({ mode, civics, officialAsked, sentences, rnd: createRandom('s') });

const res = (
  id: string,
  part: ItemResult['part'],
  outcome: ItemResult['outcome'],
  category = 'Government',
  audioOnly = false,
): ItemResult => ({
  itemId: id,
  part,
  category,
  outcome,
  ms: 1000,
  hints: 0,
  repeats: 0,
  audioOnly,
});

describe('modos', () => {
  it('hay 10 modos y solo el realista sigue el formato oficial, sin pistas, traducción ni respuestas', () => {
    expect(MODE_IDS).toHaveLength(10);
    expect(MODE_IDS.filter((m) => MODES[m].official)).toEqual(['realistic']);
    const r = MODES.realistic;
    expect([r.hints, r.translation, r.showAnswer, r.feedback, r.audioOnly]).toEqual([
      false,
      false,
      false,
      'end',
      false,
    ]);
    expect(r.civicsCount).toBeNull();
  });

  it('el plan realista usa el número de preguntas de la versión y las cuatro partes', () => {
    const p = plan('realistic', 20);
    expect(p.filter((i) => i.part === 'civics')).toHaveLength(20);
    expect(new Set(p.map((i) => i.part))).toEqual(new Set(['greeting', 'civics', 'reading', 'writing']));
    expect(plan('realistic', 10).filter((i) => i.part === 'civics')).toHaveLength(10);
  });

  it('los modos de entrenamiento acotan las partes y las preguntas', () => {
    expect(plan('beginner').map((i) => i.part)).toEqual(['greeting', 'civics', 'civics', 'civics']);
    expect(plan('written').some((i) => i.part === 'greeting')).toBe(false);
    expect(plan('guided').filter((i) => i.part === 'civics')).toHaveLength(5);
  });

  it('es reproducible con semilla y sin ítems repetidos', () => {
    expect(plan('random').map((i) => i.id)).toEqual(plan('random').map((i) => i.id));
    const ids = plan('realistic', 20).map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('las frases de escritura se dictan y las de lectura traen pasaje y pregunta', () => {
    const p = plan('hints');
    expect(p.find((i) => i.part === 'writing')?.dictation).toBe(true);
    const read = p.find((i) => i.part === 'reading');
    expect(read?.passage).toBeTruthy();
    expect(read?.prompt.endsWith('?')).toBe(true);
  });
});

describe('circunstancias especiales (S40-R03)', () => {
  it('50/20 y 55/15 omiten lectura y escritura pero conservan saludo y civismo', () => {
    const base = buildPlan({ mode: 'realistic', civics, officialAsked: 20, sentences, rnd: createRandom('s') });
    const waived = buildPlan({
      mode: 'realistic',
      civics,
      officialAsked: 20,
      sentences,
      rnd: createRandom('s'),
      englishWaived: true,
    });
    expect(base.some((i) => i.part === 'reading')).toBe(true);
    expect(waived.some((i) => i.part === 'reading' || i.part === 'writing')).toBe(false);
    expect(waived.filter((i) => i.part === 'civics')).toHaveLength(20);
    expect(waived[0]?.part).toBe('greeting');
  });
});

describe('pistas y parada', () => {
  it('la pista no revela la respuesta', () => {
    expect(hintFor('George Washington')).toBe('2 · G_____');
    expect(hintFor('freedom')).not.toContain('reedom');
  });

  it('el examinador se detiene al alcanzar los aciertos o cuando ya no se puede aprobar', () => {
    const lim = { asked: 10, passAt: 6 };
    const ok = (n: number) => Array.from({ length: n }, (_, i) => res(`q${i}`, 'civics', 'correct'));
    expect(civicsDecided(ok(5), lim)).toBe(false);
    expect(civicsDecided(ok(6), lim)).toBe(true);
    const bad = Array.from({ length: 5 }, (_, i) => res(`b${i}`, 'civics', 'incorrect'));
    expect(civicsDecided(bad, lim)).toBe(true);
    expect(civicsDecided([...ok(2), res('x', 'civics', 'not_evaluable')], lim)).toBe(false);
  });
});

describe('resultados', () => {
  const p = plan('realistic', 10);
  const lim = { official: true, passAt: 6, asked: 10 };

  it('cuenta correctas, incorrectas, incompletas, omitidas y no evaluables', () => {
    const results = [
      res('greeting', 'greeting', 'correct', 'greeting'),
      res('q0', 'civics', 'correct'),
      res('q1', 'civics', 'incorrect'),
      res('q2', 'civics', 'incomplete'),
      res('q3', 'civics', 'not_evaluable'),
    ];
    const s = summarize(p, results, lim);
    expect([s.correct, s.incorrect, s.incomplete, s.notEvaluable]).toEqual([2, 1, 1, 1]);
    expect(s.omitted).toBe(p.length - 5);
    expect(s.byCategory.Government).toEqual({ asked: 3, correct: 1 });
  });

  it('el resultado de práctica es null en entrenamiento y nunca habla de aprobar una entrevista real', () => {
    const results = Array.from({ length: 10 }, (_, i) => res(`q${i}`, 'civics', 'correct'));
    expect(summarize(p, results, { ...lim, official: false }).practiceResult).toBeNull();
    const s = summarize(p, results, lim);
    expect(s.practiceResult).toBe('met');
    expect(JSON.stringify(s)).not.toMatch(/pass|aprob/i);
  });

  it('distingue no alcanzado de incompleto', () => {
    const few = Array.from({ length: 3 }, (_, i) => res(`q${i}`, 'civics', 'correct'));
    expect(summarize(p, few, lim).practiceResult).toBe('incomplete');
    const miss = Array.from({ length: 5 }, (_, i) => res(`q${i}`, 'civics', 'incorrect'));
    expect(summarize(p, miss, lim).practiceResult).toBe('not_met');
  });

  it('la comprensión auditiva y las áreas débiles generan recomendaciones; el reconocimiento de voz queda sin datos', () => {
    const results = [
      res('q0', 'civics', 'incorrect', 'History', true),
      res('q1', 'civics', 'incorrect', 'History', true),
      res('r1', 'reading', 'incorrect', 'reading'),
    ];
    const s = summarize(p, results, lim);
    expect(s.listening).toEqual({ items: 2, correct: 0 });
    expect(s.speech).toBeNull();
    expect(s.weak).toEqual(expect.arrayContaining(['History', 'reading']));
    expect(s.recommendations).toEqual(expect.arrayContaining(['errors', 'review', 'reading', 'listening']));
    expect(summarize(p, [], lim).listening).toBeNull();
    const voiced = [
      { ...res('q0', 'civics', 'correct'), voice: { confidence: 0.9 } },
      { ...res('q1', 'civics', 'incorrect'), voice: { confidence: 0.5 } },
      { ...res('q2', 'civics', 'correct'), voice: { confidence: null } },
    ];
    expect(summarize(p, voiced, lim).speech).toEqual({ items: 3, correct: 2, avgConfidence: 0.7 });
  });
});
