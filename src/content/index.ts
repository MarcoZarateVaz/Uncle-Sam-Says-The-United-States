import courseJson from './course.demo.json';
import questionsJson from './questions.demo.json';
import governmentJson from './government.json';
import examJson from './exam-versions.json';
import type { Course, ExamVersion, GovernmentData, Lesson, Question } from './schema.ts';

/**
 * Contenido empaquetado. Se valida con Zod en CI (`npm run content:check`) y en las pruebas
 * (content.test.ts); la app no carga Zod en el arranque para cumplir el presupuesto de JS (PLAN § 5).
 */
export const course = courseJson as Course;
export const questions = questionsJson.questions as Question[];
export const government = governmentJson as GovernmentData;
export const examVersions = examJson.examVersions as ExamVersion[];
export const contentIsDemo = questionsJson.validationStatus === 'demo';

export const questionById = new Map(questions.map((q) => [q.id, q]));

export interface FlatLesson {
  lesson: Lesson;
  sectionId: string;
  unitId: string;
  index: number;
}

/** Orden lineal de la ruta (S18). Las dependencias educativas siguen el orden de la sección. */
export const flatLessons: FlatLesson[] = course.sections
  .flatMap((s) =>
    s.units.flatMap((u) => u.lessons.map((lesson) => ({ lesson, sectionId: s.id, unitId: u.id, index: 0 }))),
  )
  .map((l, index) => ({ ...l, index }));

export const lessonById = new Map(flatLessons.map((l) => [l.lesson.id, l]));

/** Versión del examen por fecha de presentación de la N-400 (S09). Devuelve null si no hay fecha. */
export function examVersionForFiledDate(filed: string | null): ExamVersion | null {
  if (!filed) return null;
  return (
    examVersions.find(
      (v) =>
        (!v.appliesTo.filedFrom || filed >= v.appliesTo.filedFrom) &&
        (!v.appliesTo.filedBefore || filed < v.appliesTo.filedBefore),
    ) ?? null
  );
}
