import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import courseJson from './course.demo.json';
import questionsJson from './questions.demo.json';
import governmentJson from './government.json';
import examJson from './exam-versions.json';
import { CourseSchema, ExamVersionSchema, GovernmentDataSchema, QuestionSchema } from './schema.ts';
import { learningConfig } from '../config/learning.ts';
import { examVersionForFiledDate } from './index.ts';

describe('contenido empaquetado (S11, S52)', () => {
  it('cumple los esquemas', () => {
    expect(() => CourseSchema.parse(courseJson)).not.toThrow();
    expect(() => z.array(QuestionSchema).parse(questionsJson.questions)).not.toThrow();
    expect(() => GovernmentDataSchema.parse(governmentJson)).not.toThrow();
    expect(() => z.array(ExamVersionSchema).parse(examJson.examVersions)).not.toThrow();
  });
  it('está marcado como demostración mientras no haya verificación oficial', () => {
    expect(questionsJson.validationStatus).toBe('demo');
    expect(questionsJson.questions.every((q) => q.origin !== 'official')).toBe(true);
  });
  it('elige la versión del examen por fecha de presentación (S09)', () => {
    expect(examVersionForFiledDate(null)).toBeNull();
    expect(examVersionForFiledDate('2025-10-20')?.id).toBe('civics-2025');
    expect(examVersionForFiledDate('2025-10-19')?.id).toBe('civics-2008');
  });
  it('la configuración de aprendizaje es coherente', () => {
    expect(learningConfig.reviewBelowAccuracy).toBeLessThanOrEqual(learningConfig.masteredMinAccuracy);
    expect(learningConfig.multipleChoiceOptions).toBeGreaterThanOrEqual(2);
  });
});
