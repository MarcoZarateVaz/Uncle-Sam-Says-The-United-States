import { describe, expect, it } from 'vitest';
import { createRandom } from '../random.ts';
import { blankCandidates, generateExercises, type ResolvedQuestion } from './exercises.ts';
import { computePath } from './path.ts';

const q = (id: string, extra: Partial<ResolvedQuestion> = {}): ResolvedQuestion => ({
  id,
  text: 'What is the supreme law of the land?',
  requiredCount: 1,
  concepts: [{ id: 'c1', answers: ['the Constitution'] }],
  distractors: ['the Declaration of Independence', 'the Articles of Confederation', 'the Emancipation Proclamation'],
  allowedKinds: ['multiple_choice', 'true_false', 'written_answer', 'word_order'],
  missingProfileData: null,
  ...extra,
});

describe('generación de ejercicios (S19, S41)', () => {
  const plan = {
    questions: [q('a'), q('b')],
    kinds: ['multiple_choice', 'true_false', 'written_answer'] as const,
    count: 6,
    attemptId: 'att',
    multipleChoiceOptions: 4,
    wordOrderMaxWords: 10,
  };
  it('es reproducible con la misma semilla', () => {
    const a = generateExercises({ ...plan, kinds: [...plan.kinds] }, createRandom('seed'));
    const b = generateExercises({ ...plan, kinds: [...plan.kinds] }, createRandom('seed'));
    expect(a).toEqual(b);
    expect(a).toHaveLength(6);
  });
  it('en opción múltiple hay exactamente una válida y ningún distractor válido', () => {
    const ex = generateExercises({ ...plan, kinds: ['multiple_choice'] }, createRandom(1));
    for (const e of ex) {
      if (e.kind !== 'multiple_choice') throw new Error('tipo');
      expect(e.options.filter((o) => o.conceptId)).toHaveLength(1);
      expect(e.options).toHaveLength(4);
    }
  });
  it('si falta un dato del perfil no inventa la respuesta (S13)', () => {
    const ex = generateExercises(
      { ...plan, questions: [q('s', { missingProfileData: 'senators', concepts: [] })] },
      createRandom(2),
    );
    expect(ex.every((e) => e.kind === 'profile_needed')).toBe(true);
  });
  it('no repite el mismo tipo dos veces seguidas si hay alternativas', () => {
    const ex = generateExercises({ ...plan, count: 10, kinds: [...plan.kinds] }, createRandom(3));
    for (let i = 1; i < ex.length; i++) expect(ex[i]?.kind).not.toBe(ex[i - 1]?.kind);
  });
});

describe('completar (S19, formato 4)', () => {
  it('oculta una palabra de contenido y ofrece distractores que no están en la frase', () => {
    const ex = generateExercises(
      {
        questions: [q('a', { allowedKinds: ['fill_blank'] })],
        kinds: ['fill_blank'],
        count: 3,
        attemptId: 'f',
        multipleChoiceOptions: 4,
        wordOrderMaxWords: 10,
        vocabulary: ['capital', 'amendments', 'celebrate', 'supreme'],
      },
      createRandom('blank'),
    );
    expect(ex).toHaveLength(3);
    for (const e of ex) {
      if (e.kind !== 'fill_blank') throw new Error('tipo');
      expect(`${e.before} ${e.answer}${e.after.startsWith('?') ? '' : ' '}${e.after}`.replace(/\s+/g, ' ').trim()).toBe(
        q('a').text,
      );
      expect(e.options.filter((o) => o.conceptId)).toHaveLength(1);
      for (const o of e.options.filter((x) => !x.conceptId))
        expect(q('a').text.toLowerCase()).not.toContain(o.text.toLowerCase());
      expect(blankCandidates(q('a').text)).toContain(e.answer);
    }
  });
  it('sin vocabulario suficiente no genera «completar»', () => {
    const ex = generateExercises(
      {
        questions: [q('a', { allowedKinds: ['fill_blank'] })],
        kinds: ['fill_blank'],
        count: 2,
        attemptId: 'g',
        multipleChoiceOptions: 4,
        wordOrderMaxWords: 10,
      },
      createRandom(1),
    );
    expect(ex).toHaveLength(0);
  });
});

describe('ruta (S18)', () => {
  const lessons = [
    { id: 'l1', kind: 'normal' },
    { id: 'l2', kind: 'normal' },
    { id: 'l3', kind: 'normal' },
  ];
  const rules = { reviewBelowAccuracy: 0.8, masteredMinCompletions: 2, masteredMinAccuracy: 0.9 };
  it('sin progreso solo la primera está disponible y el resto explica qué falta', () => {
    const { nodes, currentIndex } = computePath(lessons, {}, rules);
    expect(nodes.map((n) => n.state)).toEqual(['available', 'locked', 'locked']);
    expect(nodes[1]?.blockedBy).toBe('l1');
    expect(currentIndex).toBe(0);
  });
  it('distingue completado, repaso y dominado', () => {
    const { nodes, currentIndex } = computePath(
      lessons,
      {
        l1: { completedCount: 2, bestAccuracy: 1, lastAccuracy: 1, inProgress: false },
        l2: { completedCount: 1, bestAccuracy: 0.5, lastAccuracy: 0.5, inProgress: false },
      },
      rules,
    );
    expect(nodes.map((n) => n.state)).toEqual(['mastered', 'needs_review', 'available']);
    expect(currentIndex).toBe(2);
  });
  it('el diagnóstico abre lecciones hasta el punto sugerido sin completarlas (S08)', () => {
    const lessons = ['a', 'b', 'c', 'd'].map((id) => ({ id, kind: 'normal' }));
    const r = computePath(lessons, {}, rules, 2);
    expect(r.nodes.map((n) => n.state)).toEqual(['available', 'available', 'available', 'locked']);
    expect(r.currentIndex).toBe(2);
  });
});
