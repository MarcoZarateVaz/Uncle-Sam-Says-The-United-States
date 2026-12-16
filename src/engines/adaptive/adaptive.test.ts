import { describe, expect, it } from 'vitest';
import { fsrsConfig, intervalFor, isDue, newCard, retrievability, review } from './fsrs.ts';
import { bandOf, masteryOf } from './mastery.ts';
import { buildQueues } from './queues.ts';
import { consistencyOf, readiness } from './readiness.ts';
import { recommend, recommendConfig } from './recommend.ts';
import { pickQuestions, type QuestionRef } from './rotation.ts';
import { evidenceOf } from './skills.ts';
import { newStats, ratingOf, recordAnswer, type QuestionStats } from './stats.ts';

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 11, 16, 12);

function answer(
  s: QuestionStats,
  outcome: Parameters<typeof recordAnswer>[1]['outcome'],
  at: number,
  kind = 'written_answer',
  hints = 0,
) {
  return recordAnswer(s, { kind, outcome, hints, now: at });
}

describe('repetición espaciada (S27)', () => {
  it('una tarjeta nueva avanza por pasos de aprendizaje y se gradúa a repaso en días', () => {
    let c = review(newCard(), 2, T0);
    expect(c.state).toBe('learning');
    expect(c.due).toBe(T0 + 10 * 60_000); // «difícil» repite el primer paso: 10 minutos
    c = review(c, 3, c.due!);
    expect(c.state).toBe('learning');
    expect(c.due! - c.lastReview!).toBe(1440 * 60_000); // «bien» pasa al paso de 1 día
    c = review(c, 3, c.due!);
    expect(c.state).toBe('review');
    expect(c.intervalDays).toBeGreaterThanOrEqual(1);
  });
  it('el intervalo crece con aciertos y un fallo reprograma pronto', () => {
    let c = review(newCard(), 3, T0);
    c = review(c, 3, c.due!);
    c = review(c, 3, c.due!);
    const first = c.intervalDays;
    c = review(c, 3, c.due!);
    expect(c.intervalDays).toBeGreaterThan(first);
    const lapsed = review(c, 1, c.due!);
    expect(lapsed.state).toBe('relearning');
    expect(lapsed.lapses).toBe(1);
    expect(lapsed.due! - lapsed.lastReview!).toBe(10 * 60_000);
    expect(lapsed.stability).toBeLessThan(c.stability);
  });
  it('registra los nueve campos y limita el historial', () => {
    let c = newCard();
    for (let i = 0; i < 40; i++) c = review(c, 3, T0 + i * DAY);
    expect(Object.keys(c).sort()).toEqual(
      [
        'difficulty',
        'due',
        'history',
        'intervalDays',
        'lapses',
        'lastReview',
        'reps',
        'stability',
        'state',
        'step',
      ].sort(),
    );
    expect(c.history.length).toBeLessThanOrEqual(fsrsConfig.historyLimit);
    expect(c.reps).toBe(40);
  });
  it('la recuperabilidad cae con el tiempo y el intervalo respeta la retención buscada', () => {
    let c = review(newCard(), 3, T0);
    c = review(c, 3, c.due!);
    c = review(c, 3, c.due!);
    expect(retrievability(c, c.lastReview!)).toBeCloseTo(1, 5);
    expect(retrievability(c, c.lastReview! + 30 * DAY)).toBeLessThan(retrievability(c, c.lastReview! + DAY));
    expect(retrievability(c, c.lastReview! + intervalFor(c.stability, fsrsConfig) * DAY)).toBeGreaterThan(0.85);
    expect(isDue(c, c.due! + 1)).toBe(true);
    expect(isDue(newCard(), T0)).toBe(false);
  });
  it('los intervalos se configuran', () => {
    const c = review(newCard(), 3, T0, { ...fsrsConfig, learningSteps: [1, 2] });
    expect(c.due).toBe(T0 + 2 * 60_000);
  });
});

describe('registro por pregunta y señales (S26, S41)', () => {
  it('errores técnicos y no evaluables no cuentan ni a favor ni en contra', () => {
    const s = newStats('q.1', 'History', 2, T0);
    expect(evidenceOf('technical_error')).toBe('none');
    expect(answer(s, 'technical_error', T0)).toBe(s);
    expect(answer(s, 'not_evaluable', T0)).toBe(s);
    expect(answer(s, 'ambiguous', T0)).toBe(s);
  });
  it('acierto, error y valoración según pistas y formato', () => {
    expect(ratingOf({ kind: 'multiple_choice', outcome: 'correct' })).toBe(3);
    expect(ratingOf({ kind: 'written_answer', outcome: 'correct' })).toBe(4);
    expect(ratingOf({ kind: 'written_answer', outcome: 'correct', hints: 1 })).toBe(2);
    expect(ratingOf({ kind: 'written_answer', outcome: 'partial' })).toBe(1);
    const s = answer(answer(newStats('q.1', 'History', 2, T0), 'correct', T0), 'incorrect', T0 + 1000);
    expect(s).toMatchObject({ appearances: 2, correct: 1, errors: 1, recent: [true, false] });
  });
  it('cada formato suma evidencia solo a las habilidades que ejercita', () => {
    const s = answer(newStats('q.1', 'History', 2, T0), 'correct', T0, 'listen_select');
    expect(Object.keys(s.bySkill)).toEqual(['listening']);
  });
});

describe('dominio 0–100 (S28)', () => {
  const build = (n: number, kinds: string[], ok = true) => {
    let s = newStats('q.1', 'History', 2, T0);
    for (let i = 0; i < n; i++) s = answer(s, ok ? 'correct' : 'incorrect', T0 + i * 3600_000, kinds[i % kinds.length]);
    return s;
  };
  it('sin evidencia mínima no hay estimación', () => {
    expect(masteryOf(undefined, T0)).toBeNull();
    expect(masteryOf(build(1, ['written_answer']), T0)).toBeNull();
  });
  it('sube con aciertos variados y sin opciones; baja con errores', () => {
    const good = masteryOf(build(6, ['written_answer', 'multiple_choice', 'listen_select']), T0 + 6 * 3600_000)!;
    const bad = masteryOf(build(6, ['written_answer'], false), T0 + 6 * 3600_000)!;
    expect(good).toBeGreaterThan(bad);
    expect(good).toBeGreaterThanOrEqual(60);
    expect(bad).toBeLessThan(40);
  });
  it('las pistas restan y sin recuerdo libre no se llega a «dominado»', () => {
    let s = newStats('q.1', 'History', 2, T0);
    for (let i = 0; i < 8; i++) s = answer(s, 'correct', T0 + i * 3600_000, 'multiple_choice');
    expect(masteryOf(s, T0 + 8 * 3600_000)!).toBeLessThanOrEqual(89);
    const hinted = { ...s, hintsUsed: 8 };
    expect(masteryOf(hinted, T0 + 8 * 3600_000)!).toBeLessThan(masteryOf(s, T0 + 8 * 3600_000)!);
  });
  it('seis bandas con los cortes de S28', () => {
    expect([0, 19, 20, 39, 40, 59, 60, 79, 80, 94, 95, 100].map((n) => bandOf(n))).toEqual([
      'none',
      'none',
      'beginner',
      'beginner',
      'developing',
      'developing',
      'competent',
      'competent',
      'advanced',
      'advanced',
      'mastered',
      'mastered',
    ]);
  });
  it('es independiente del XP: el cálculo no recibe XP ni monedas', () => {
    const s = build(5, ['written_answer', 'multiple_choice']);
    expect(masteryOf(s, T0 + DAY)).toBe(masteryOf({ ...s }, T0 + DAY));
    expect(masteryOf.length).toBeLessThanOrEqual(3);
  });
});

describe('Readiness Score (S28)', () => {
  const many = (n: number, kind: string, ok = true) =>
    Array.from({ length: n }, (_, i) => {
      let s = newStats(`q.${kind}.${i}`, 'History', 2, T0);
      for (let k = 0; k < 3; k++) s = answer(s, ok ? 'correct' : 'incorrect', T0 + (i * 3 + k) * 60_000, kind);
      return s;
    });
  it('sin evidencia no hay cifra y se explica qué falta', () => {
    const r = readiness({ stats: [], simulations: [], now: T0, poolSize: 100 });
    expect(r.overall).toBeNull();
    expect(r.covered).toBe(0);
    expect(r.components.every((c) => c.score === null)).toBe(true);
  });
  it('no inventa habilidades no practicadas', () => {
    const r = readiness({ stats: many(12, 'multiple_choice'), simulations: [], now: T0 + 1000, poolSize: 100 });
    const by = Object.fromEntries(r.components.map((c) => [c.component, c.score]));
    expect(by.civic).not.toBeNull();
    expect(by.listening).toBeNull();
    expect(by.speaking).toBeNull();
    expect(by.simulations).toBeNull();
    expect(r.overall).not.toBeNull();
    expect(r.covered).toBeLessThan(1);
  });
  it('sin conocimiento cívico estimado no hay cifra global aunque haya otras habilidades', () => {
    const r = readiness({ stats: many(3, 'listen_select'), simulations: [], now: T0 + 1000, poolSize: 100 });
    expect(r.components.find((c) => c.component === 'listening')!.score).not.toBeNull();
    expect(r.overall).toBeNull();
  });
  it('solo cuentan los simulacros con la regla oficial', () => {
    const base = { stats: many(12, 'multiple_choice'), now: T0 + 1000, poolSize: 100 };
    const none = readiness({ ...base, simulations: [{ at: 1, correct: 9, incorrect: 1, official: false }] });
    expect(none.components.find((c) => c.component === 'simulations')!.score).toBeNull();
    const some = readiness({ ...base, simulations: [{ at: 1, correct: 8, incorrect: 2, official: true }] });
    expect(some.components.find((c) => c.component === 'simulations')!.score).toBe(80);
  });
  it('consistencia: un rendimiento parejo puntúa más que uno irregular', () => {
    const even = Array.from({ length: 24 }, (_, i) => i % 2 === 0);
    const wild = [...Array(6).fill(true), ...Array(6).fill(false), ...Array(6).fill(true), ...Array(6).fill(false)];
    expect(consistencyOf(even)!).toBeGreaterThan(consistencyOf(wild)!);
    expect(consistencyOf([true, false])).toBeNull();
  });
});

describe('rotación inteligente (S41)', () => {
  const pool: QuestionRef[] = Array.from({ length: 30 }, (_, i) => ({
    id: `q.${i}`,
    category: ['History', 'Government', 'Rights'][i % 3]!,
    difficulty: 2,
  }));
  const stats = new Map<string, QuestionStats>();
  for (let i = 0; i < 10; i++) {
    let s = newStats(`q.${i}`, pool[i]!.category, 2, T0 - 20 * DAY);
    s = answer(s, i % 2 ? 'incorrect' : 'correct', T0 - (20 - i) * DAY);
    stats.set(s.questionId, s);
  }
  it('primero lo nunca visto', () => {
    const picked = pickQuestions(pool, stats, { count: 10, seed: 'a', now: T0 });
    expect(picked.every((q) => !stats.has(q.id))).toBe(true);
  });
  it('misma semilla, misma selección; otra semilla puede variar el desempate', () => {
    const a = pickQuestions(pool, new Map(), { count: 8, seed: 's1', now: T0 }).map((q) => q.id);
    expect(pickQuestions(pool, new Map(), { count: 8, seed: 's1', now: T0 }).map((q) => q.id)).toEqual(a);
    expect(pickQuestions(pool, new Map(), { count: 8, seed: 's2', now: T0 }).map((q) => q.id)).not.toEqual(a);
  });
  it('entre lo ya visto, antes lo más antiguo y fallado', () => {
    const seen = pool.slice(0, 10);
    const picked = pickQuestions(seen, stats, { count: 3, seed: 'x', now: T0 });
    expect(picked.some((q) => Number(q.id.split('.')[1]) % 2 === 1)).toBe(true);
    expect(picked[0]!.id).not.toBe('q.9');
  });
  it('no repite en la sesión y equilibra categorías', () => {
    const first = pickQuestions(pool, new Map(), { count: 6, seed: 'k', now: T0, balance: true });
    const cats = first.reduce<Record<string, number>>((m, q) => ({ ...m, [q.category]: (m[q.category] ?? 0) + 1 }), {});
    expect(Math.max(...Object.values(cats))).toBeLessThanOrEqual(3);
    const second = pickQuestions(pool, new Map(), {
      count: 6,
      seed: 'k',
      now: T0,
      exclude: new Set(first.map((q) => q.id)),
    });
    expect(second.some((q) => first.some((f) => f.id === q.id))).toBe(false);
  });
});

describe('colas de repaso (S27-R03)', () => {
  const pool: QuestionRef[] = ['a', 'b', 'c', 'd'].map((id) => ({ id: `q.${id}`, category: 'History', difficulty: 2 }));
  it('separa nuevas, vencidas, programadas y errores; un repaso nunca trae contenido nuevo', () => {
    const stats = new Map<string, QuestionStats>();
    let b = answer(newStats('q.b', 'History', 2, T0 - 5 * DAY), 'correct', T0 - 5 * DAY);
    b = { ...b, card: { ...b.card, due: T0 - 1000 } };
    let c = answer(newStats('q.c', 'History', 2, T0), 'correct', T0);
    c = { ...c, card: { ...c.card, due: T0 + DAY } };
    const d = answer(newStats('q.d', 'History', 2, T0), 'incorrect', T0);
    stats.set('q.b', b);
    stats.set('q.c', c);
    stats.set('q.d', d);
    const q = buildQueues(pool, stats, T0);
    expect(q.new).toEqual(['q.a']);
    expect(q.due).toContain('q.b');
    expect(q.upcoming).toContain('q.c');
    expect(q.errors).toEqual(['q.d']);
    expect(q.due).not.toContain('q.a');
  });
});

describe('reglas de recomendación (S26-R02)', () => {
  const t = (id: string, category: string, kinds: [string, boolean][], hints = 0) => {
    let s = newStats(id, category, 2, T0);
    kinds.forEach(([k, ok], i) => (s = answer(s, ok ? 'correct' : 'incorrect', T0 + i * 1000, k, hints)));
    return s;
  };
  it('categoría débil', () => {
    const r = recommend(
      [
        t(
          'q.1',
          'History',
          Array.from({ length: 6 }, () => ['multiple_choice', false]),
        ),
      ],
      T0 + 1e4,
      0,
    );
    expect(r.find((x) => x.rule === 'weakCategory')?.params.category).toBe('History');
  });
  it('reconoce entre opciones pero no sabe escribir', () => {
    const r = recommend(
      [
        t(
          'q.1',
          'History',
          Array.from({ length: 6 }, () => ['multiple_choice', true]),
        ),
        t(
          'q.2',
          'Rights',
          Array.from({ length: 6 }, () => ['written_answer', false]),
        ),
      ],
      T0 + 1e4,
      0,
    );
    expect(r.some((x) => x.rule === 'recognitionNotRecall')).toBe(true);
  });
  it('escucha o habla por detrás del conocimiento', () => {
    const r = recommend(
      [
        t(
          'q.1',
          'History',
          Array.from({ length: 6 }, () => ['multiple_choice', true]),
        ),
        t(
          'q.2',
          'History',
          Array.from({ length: 6 }, () => ['listen_select', false]),
        ),
        t(
          'q.3',
          'History',
          Array.from({ length: 6 }, () => ['listen_repeat', false]),
        ),
      ],
      T0 + 1e4,
      0,
    );
    expect(r.map((x) => x.rule)).toEqual(expect.arrayContaining(['listeningBehind', 'speakingBehind']));
  });
  it('demasiadas pistas, olvido de lo dominado, tema dominado y palabras difíciles', () => {
    expect(
      recommend(
        [
          t(
            'q.1',
            'History',
            Array.from({ length: 6 }, () => ['multiple_choice', true]),
            1,
          ),
        ],
        T0 + 1e4,
        0,
      ).some((x) => x.rule === 'tooManyHints'),
    ).toBe(true);
    const old = t('q.1', 'History', [
      ['written_answer', true],
      ['written_answer', true],
      ['written_answer', true],
    ]);
    const s = { ...old, card: { ...old.card, state: 'review' as const, stability: 2, lastReview: T0 } };
    expect(recommend([s], T0 + 90 * DAY, 0).find((x) => x.rule === 'forgotten')?.questionIds).toEqual(['q.1']);
    const mastered = Array.from({ length: 3 }, (_, i) =>
      t(
        `q.m${i}`,
        'Rights',
        Array.from({ length: 8 }, () => ['written_answer', true]),
      ),
    );
    expect(recommend(mastered, T0 + 1e4, 0).some((x) => x.rule === 'masteredTopic')).toBe(true);
    expect(recommend([], T0, 4).some((x) => x.rule === 'hardWords')).toBe(true);
  });
  it('cada regla se puede desactivar', () => {
    expect(recommend([], T0, 9, allOff)).toEqual([]);
  });
});

const allOff = {
  ...recommendConfig,
  enabled: Object.fromEntries(
    Object.keys(recommendConfig.enabled).map((k) => [k, false]),
  ) as typeof recommendConfig.enabled,
};
