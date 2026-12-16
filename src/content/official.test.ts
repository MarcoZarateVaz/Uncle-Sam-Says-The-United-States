import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import bank2008 from './banks/uscis-2008.json';
import bank2025 from './banks/uscis-2025.json';
import {
  activateExamVersion,
  activeBank,
  contentIsDemo,
  ensureOfficials,
  examVersionForFiledDate,
  examVersionForProfile,
  flatLessons,
  questionById,
  questions,
} from './index.ts';
import { buildOfficialContent, isGradable, type OfficialBank } from './official.ts';
import { evaluate } from '../engines/assessment/evaluate.ts';
import { mockLimits, mockProgress, pickMockQuestions } from '../engines/exam/mock.ts';
import { createRandom } from '../engines/random.ts';
import { db } from '../database/db.ts';
import { deleteAllData } from '../services/backup.ts';
import { resolveQuestion } from '../services/questions.ts';
import { correctAnswer } from '../services/testHelpers.ts';
import { currentExercise, startOrResume, submitAnswer } from '../services/lessonSession.ts';
import examJson from './exam-versions.json';

const banks = { '2008': bank2008 as unknown as OfficialBank, '2025': bank2025 as unknown as OfficialBank };
const ctx = { stateId: 'CA' };

afterEach(async () => {
  await activateExamVersion(null);
});

describe('bancos oficiales de USCIS', () => {
  it.each([
    ['2008', 100],
    ['2025', 128],
  ] as const)('versión %s: %i identificadores oficiales únicos y 20 preguntas 65/20', (key, count) => {
    const b = banks[key];
    expect(b.questions).toHaveLength(count);
    expect(new Set(b.questions.map((q) => q.id)).size).toBe(count);
    expect(b.questions.map((q) => q.number)).toEqual(Array.from({ length: count }, (_, i) => i + 1));
    expect(b.questions.every((q) => q.id.startsWith(`${key}-`) && q.examVersionId === b.examVersionId)).toBe(true);
    expect(b.questions.filter((q) => q.study6520)).toHaveLength(20);
  });

  it('las marcas 65/20 coinciden con las listas oficiales', () => {
    const stars = (k: '2008' | '2025') => banks[k].questions.filter((q) => q.study6520).map((q) => q.number);
    expect(stars('2008')).toEqual([6, 11, 13, 17, 20, 27, 28, 44, 45, 49, 54, 56, 70, 75, 78, 85, 94, 95, 97, 99]);
    expect(stars('2025')).toEqual([2, 7, 12, 20, 30, 36, 38, 39, 44, 52, 61, 66, 74, 78, 86, 94, 113, 115, 121, 126]);
  });

  it('cuántas respuestas distintas pide cada pregunta', () => {
    const many = (k: '2008' | '2025') =>
      Object.fromEntries(
        banks[k].questions.filter((q) => q.requiredAnswerCount > 1).map((q) => [q.number, q.requiredAnswerCount]),
      );
    expect(many('2008')).toEqual({ 9: 2, 36: 2, 51: 2, 55: 2, 64: 3, 100: 2 });
    expect(many('2025')).toEqual({ 10: 2, 48: 2, 65: 3, 67: 2, 69: 2, 81: 5, 126: 3 });
  });

  it('las respuestas variables no llevan lista fija: se resuelven por fecha y, sin dato verificado, no se califican', async () => {
    await ensureOfficials();
    for (const b of Object.values(banks)) {
      const variable = b.questions.filter((q) => q.answerSource !== 'fixed');
      expect(variable.length).toBeGreaterThan(0);
      for (const q of variable) {
        expect(q.answers).toEqual([]);
        expect(q.validationStatus).toBe('pending');
      }
      const built = buildOfficialContent(b);
      for (const q of built.questions.filter((x) => x.answerSource === 'testupdates')) {
        expect(q.officialKey, q.id).not.toBeNull();
        expect(isGradable(q)).toBe(false);
        expect(resolveQuestion(q, { ...ctx, today: '2026-12-16' }).missingProfileData, q.id).toBeNull();
        // Fuera del alcance de los datos (p. ej. 2040) no se inventa nada.
        // Los cargos con mandato acotado no se inventan al acabar; el presidente del Tribunal Supremo y el nº de jueces no caducan.
        if (!['chief_justice', 'justice_count'].includes(q.officialKey ?? ''))
          expect(resolveQuestion(q, { ...ctx, today: '2040-01-01' }).missingProfileData, q.id).toBe('official_update');
      }
    }
  });

  it('cada respuesta oficial se califica como correcta y los distractores nunca', () => {
    for (const b of Object.values(banks)) {
      for (const q of buildOfficialContent(b).questions.filter((x) => x.concepts.length)) {
        const specs = q.concepts.map((c) => ({ id: c.id, answers: [c.official, ...c.variants] }));
        for (const c of q.concepts) {
          const r = evaluate({
            policy: 'civics',
            answer: c.official,
            concepts: specs,
            requiredCount: 1,
            knownWrong: q.distractors,
          });
          expect(r.outcome, `${q.id} «${c.official}»`).toBe('correct');
        }
        for (const d of q.distractors) {
          expect(
            evaluate({ policy: 'civics', answer: d, concepts: specs, requiredCount: 1 }).outcome,
            `${q.id} «${d}»`,
          ).not.toBe('correct');
        }
      }
    }
  });

  it('si se piden varias respuestas, repetir una no cuenta dos veces', () => {
    for (const b of Object.values(banks)) {
      for (const q of buildOfficialContent(b).questions.filter((x) => x.requiredAnswerCount > 1)) {
        const specs = q.concepts.map((c) => ({ id: c.id, answers: [c.official, ...c.variants] }));
        const n = q.requiredAnswerCount;
        for (const c of q.concepts) {
          const one = evaluate({ policy: 'civics', answer: c.official, concepts: specs, requiredCount: n });
          expect(one.outcome, `${q.id} una sola`).toBe('incomplete');
          const repeated = evaluate({
            policy: 'civics',
            answer: Array(n).fill(c.official).join(' and '),
            concepts: specs,
            requiredCount: n,
          });
          expect(repeated.outcome, `${q.id} «${c.official}» repetida`).toBe('incomplete');
          expect(repeated.matchedConceptIds).toEqual([c.id]);
        }
        const distinct = q.concepts
          .slice(0, n)
          .map((c) => c.official)
          .join(' and ');
        expect(evaluate({ policy: 'civics', answer: distinct, concepts: specs, requiredCount: n }).outcome, q.id).toBe(
          'correct',
        );
      }
    }
  });
});

describe('elección de versión', () => {
  it('19/10/2025 → 2008; 20/10/2025 → 2025; sin fecha → ninguna', () => {
    expect(examVersionForFiledDate('2025-10-19')?.id).toBe('civics-2008');
    expect(examVersionForFiledDate('2025-10-20')?.id).toBe('civics-2025');
    expect(examVersionForFiledDate('2025-10-21')?.id).toBe('civics-2025');
    expect(examVersionForFiledDate('2019-03-01')?.id).toBe('civics-2008');
    expect(examVersionForFiledDate(null)).toBeNull();
    expect(examVersionForFiledDate('')).toBeNull();
  });
  it('sin fecha ni elección manual no se asume ninguna versión', () => {
    expect(examVersionForProfile({ examChoice: 'unknown', examFiledDate: null })).toBeNull();
    expect(examVersionForProfile({ examChoice: 'not_filed', examFiledDate: null, examVersionId: null })).toBeNull();
    expect(examVersionForProfile({ examChoice: 'date', examFiledDate: null })).toBeNull();
    expect(examVersionForProfile({ examChoice: 'date', examFiledDate: '2025-10-19' })?.id).toBe('civics-2008');
    expect(
      examVersionForProfile({ examChoice: 'unknown', examFiledDate: null, examVersionId: 'civics-2025' })?.id,
    ).toBe('civics-2025');
    expect(examVersionForProfile({ examChoice: 'unknown', examFiledDate: null, examVersionId: 'otra' })).toBeNull();
  });
});

describe('contenido activo', () => {
  it('por defecto es el DEMO, separado de los bancos oficiales', () => {
    expect(contentIsDemo).toBe(true);
    expect(activeBank).toBeNull();
    expect(questions.every((q) => q.origin !== 'official')).toBe(true);
  });

  it.each([
    ['civics-2008', 100, '2008'],
    ['civics-2025', 128, '2025'],
  ] as const)('%s carga su banco completo y no mezcla otra versión ni el DEMO', async (id, count, key) => {
    await activateExamVersion(id);
    expect(contentIsDemo).toBe(false);
    expect(questions).toHaveLength(count);
    expect(
      questions.every((q) => q.origin === 'official' && q.examVersionIds.join() === id && q.id.startsWith(`q.${key}.`)),
    ).toBe(true);
    expect(flatLessons.length).toBeGreaterThan(10);
    for (const f of flatLessons) for (const qid of f.lesson.questionIds) expect(questionById.has(qid)).toBe(true);
    expect(flatLessons.every((f) => f.lesson.id.startsWith(`lesson.${key}.`))).toBe(true);
  });

  it('mismo número, versiones distintas: identificadores que no colisionan', async () => {
    await activateExamVersion('civics-2008');
    const a = new Set(questions.map((q) => q.id));
    await activateExamVersion('civics-2025');
    const b = new Set(questions.map((q) => q.id));
    expect([...a].filter((x) => b.has(x))).toEqual([]);
    expect(questionById.get('q.2025.001')?.text).not.toBe(banks['2008'].questions[0]!.text);
  });
});

describe('lección y práctica con el banco elegido', () => {
  beforeEach(async () => {
    await deleteAllData();
  });

  it.each(['civics-2008', 'civics-2025'] as const)(
    'una lección de %s solo pregunta preguntas de su banco',
    async (id) => {
      await activateExamVersion(id);
      const key = id.slice(-4);
      const lessonId = flatLessons[0]!.lesson.id;
      const { attempt } = await startOrResume(lessonId, ctx);
      expect(attempt.queue.length).toBeGreaterThan(0);
      for (const exercise of attempt.exercises) {
        expect(exercise.questionId.startsWith(`q.${key}.`)).toBe(true);
        expect(questionById.get(exercise.questionId)?.origin).toBe('official');
      }
      const cur = currentExercise(attempt)!;
      const out = await submitAnswer(attempt.id, cur.exercise.id, correctAnswer(cur.exercise), 'k1', ctx);
      expect(out.result.outcome).toBe('correct');
      expect(await db.exerciseAttempts.count()).toBe(1);
    },
  );

  it('el progreso de cada versión se guarda aparte', async () => {
    await activateExamVersion('civics-2008');
    const a = await startOrResume(flatLessons[0]!.lesson.id, ctx);
    await activateExamVersion('civics-2025');
    const b = await startOrResume(flatLessons[0]!.lesson.id, ctx);
    expect(b.attempt.id).not.toBe(a.attempt.id);
    expect(b.attempt.lessonId).not.toBe(a.attempt.lessonId);
    expect(await db.lessonAttempts.count()).toBe(2);
  });
});

describe('simulacro con las reglas oficiales', () => {
  const rules = (id: string) => examJson.examVersions.find((v) => v.id === id)!.rules!;

  it('límites por versión y 65/20', () => {
    expect(mockLimits(rules('civics-2008'), false)).toEqual({ asked: 10, passAt: 6 });
    expect(mockLimits(rules('civics-2025'), false)).toEqual({ asked: 20, passAt: 12 });
    expect(mockLimits(rules('civics-2008'), true)).toEqual({ asked: 10, passAt: 6 });
    expect(mockLimits(rules('civics-2025'), true)).toEqual({ asked: 10, passAt: 6 });
  });

  it('aprueba al llegar al mínimo y suspende cuando ya no se puede aprobar', () => {
    const l08 = mockLimits(rules('civics-2008'), false);
    expect(mockProgress(l08, [true, true, true, true, true]).status).toBe('running');
    expect(mockProgress(l08, [true, true, true, true, true, true]).status).toBe('passed');
    expect(mockProgress(l08, [false, false, false, false]).status).toBe('running');
    expect(mockProgress(l08, [false, false, false, false, false]).status).toBe('failed');
    const l25 = mockLimits(rules('civics-2025'), false);
    expect(mockProgress(l25, Array(11).fill(true)).status).toBe('running');
    expect(mockProgress(l25, Array(12).fill(true)).status).toBe('passed');
    expect(mockProgress(l25, [...Array(8).fill(false)]).status).toBe('running');
    expect(mockProgress(l25, [...Array(9).fill(false)]).status).toBe('failed');
  });

  it.each([
    ['civics-2008', 10, false],
    ['civics-2025', 20, false],
    ['civics-2008', 10, true],
    ['civics-2025', 10, true],
  ] as const)('%s elige %i preguntas calificables sin repetir (65/20: %s)', async (id, asked, study6520) => {
    await activateExamVersion(id);
    const limits = mockLimits(rules(id), study6520);
    const pool = questions.filter((q) => isGradable(q) && (!study6520 || q.study6520));
    const picked = pickMockQuestions(pool, limits, createRandom('prueba'));
    expect(picked).toHaveLength(asked);
    expect(new Set(picked.map((q) => q.id)).size).toBe(asked);
    expect(picked.every((q) => q.answerSource === 'fixed' && (!study6520 || q.study6520))).toBe(true);
  });
});
