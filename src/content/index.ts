import courseJson from './course.demo.json';
import questionsJson from './questions.demo.json';
import governmentJson from './government.json';
import examJson from './exam-versions.json';
import {
  CourseSchema,
  ExamVersionSchema,
  GovernmentDataSchema,
  QuestionSchema,
  type Course,
  type ExamVersion,
  type GovernmentData,
  type Lesson,
  type Question,
} from './schema.ts';
import { z } from 'zod';

/** Carga y valida el contenido empaquetado. Falla rápido si un JSON no cumple su esquema. */
export const course: Course = CourseSchema.parse(courseJson);
export const questions: Question[] = z.array(QuestionSchema).parse(questionsJson.questions);
export const government: GovernmentData = GovernmentDataSchema.parse(governmentJson);
export const examVersions: ExamVersion[] = z.array(ExamVersionSchema).parse(examJson.examVersions);
export const contentIsDemo = questionsJson.validationStatus === 'demo';

export const questionById = new Map(questions.map((q) => [q.id, q]));

export interface FlatLesson {
  lesson: Lesson;
  sectionId: string;
  unitId: string;
  index: number;
}

/** Orden lineal de la ruta (S18). Las dependencias educativas siguen el orden de la sección. */
export const flatLessons: FlatLesson[] = course.sections.flatMap((s) =>
  s.units.flatMap((u) => u.lessons.map((lesson) => ({ lesson, sectionId: s.id, unitId: u.id, index: 0 }))),
).map((l, index) => ({ ...l, index }));

export const lessonById = new Map(flatLessons.map((l) => [l.lesson.id, l]));

/** Versión del examen por fecha de presentación de la N-400 (S09). Devuelve null si no hay fecha. */
export function examVersionForFiledDate(filed: string | null): ExamVersion | null {
  if (!filed) return null;
  return (
    examVersions.find(
      (v) => (!v.appliesTo.filedFrom || filed >= v.appliesTo.filedFrom) && (!v.appliesTo.filedBefore || filed < v.appliesTo.filedBefore),
    ) ?? null
  );
}
