import courseJson from './course.demo.json';
import questionsJson from './questions.demo.json';
import governmentJson from './government.json';
import examJson from './exam-versions.json';
import type { Course, ExamVersion, GovernmentData, Lesson, Question } from './schema.ts';
import { buildOfficialContent, type OfficialBank, type OfficialContent } from './official.ts';
import {
  federalAnswerOn,
  governmentOn as resolveGovernment,
  localToday,
  stateTermsOn,
  type FederalAnswer,
  type OfficialsData,
} from './officials.ts';
import { needsReverification, reviewFindings } from './freshness.ts';

/**
 * Contenido empaquetado. Se valida con Zod en CI (`npm run content:check`) y en las pruebas
 * (content.test.ts); la app no carga Zod en el arranque para cumplir el presupuesto de JS (PLAN § 5).
 *
 * Hay dos contenidos que nunca se mezclan:
 *  - DEMO (por defecto): 10 preguntas de desarrollo, marcadas en pantalla. Solo se usa si no hay versión elegida.
 *  - OFICIAL: el banco de USCIS de la versión elegida (2008 o 2025), cargado bajo demanda y precargado por el service worker.
 * Los exports cambian con `activateContent` (enlaces vivos de ES modules): lee siempre el valor actual.
 */
const governmentBase = governmentJson as GovernmentData;
/**
 * Cargos y datos por estado con mandatos con fecha (`officials.json`, fragmento aparte). Hasta que se carga, o si falla,
 * no hay nombres: nunca se inventa un funcionario.
 */
let officials: OfficialsData | null = null;
export async function ensureOfficials(): Promise<void> {
  if (!officials) officials = (await import('./officials.json')).default as unknown as OfficialsData;
}
/** Datos de estado vigentes en una fecha (por defecto, hoy). Solo valores verificados. */
export function governmentOn(date: string = localToday()): GovernmentData {
  return resolveGovernment(governmentBase, officials, date);
}
export function stateOfficialsOn(stateId: string, date: string = localToday()) {
  return stateTermsOn(officials, stateId, date);
}
export function federalAnswer(key: string, date: string = localToday()): FederalAnswer | null {
  return officials ? federalAnswerOn(officials, key, date) : null;
}
/** ¿Hay datos temporales que conviene verificar de nuevo? Sin los datos cargados no se afirma nada (S14-R04). */
export function governmentNeedsReview(today: string = localToday()): boolean {
  return officials ? needsReverification(reviewFindings(officials, today)) : false;
}
/** Nombres y versión de datos; para los valores vigentes usa `governmentOn()`. */
export const government = governmentBase;
export const examVersions = examJson.examVersions as ExamVersion[];

const demoQuestions = (questionsJson.questions as unknown as Question[]).map((q) => ({
  ...q,
  study6520: q.study6520 ?? false,
  answerSource: q.answerSource ?? 'demo',
})) as Question[];
const demoCourse = courseJson as Course;

export interface FlatLesson {
  lesson: Lesson;
  sectionId: string;
  unitId: string;
  index: number;
}

function flatten(c: Course): FlatLesson[] {
  return c.sections
    .flatMap((s) =>
      s.units.flatMap((u) => u.lessons.map((lesson) => ({ lesson, sectionId: s.id, unitId: u.id, index: 0 }))),
    )
    .map((l, index) => ({ ...l, index }));
}

export let course: Course = demoCourse;
export let questions: Question[] = demoQuestions;
export let contentIsDemo = questionsJson.validationStatus === 'demo';
export let questionById = new Map(questions.map((q) => [q.id, q]));
/** Orden lineal de la ruta (S18). Las dependencias educativas siguen el orden de la sección. */
export let flatLessons: FlatLesson[] = flatten(course);
export let lessonById = new Map(flatLessons.map((l) => [l.lesson.id, l]));
/** Versión oficial activa (null en modo DEMO) y su banco. */
export let activeExamId: string | null = null;
export let activeBank: OfficialBank | null = null;
/** Cambia cada vez que se activa otro contenido: sirve de clave para repintar la app. */
export let contentEpoch = 0;

export function activateContent(c: OfficialContent | null): void {
  if (c) {
    course = c.course;
    questions = c.questions;
    contentIsDemo = false;
    activeExamId = c.bank.examVersionId;
    activeBank = c.bank;
  } else {
    course = demoCourse;
    questions = demoQuestions;
    contentIsDemo = questionsJson.validationStatus === 'demo';
    activeExamId = null;
    activeBank = null;
  }
  questionById = new Map(questions.map((q) => [q.id, q]));
  flatLessons = flatten(course);
  lessonById = new Map(flatLessons.map((l) => [l.lesson.id, l]));
  contentEpoch += 1;
}

/** Los bancos son fragmentos aparte: el arranque no los descarga hasta saber qué versión corresponde. */
const loaders: Record<string, () => Promise<{ default: unknown }>> = {
  'civics-2008': () => import('./banks/uscis-2008.json'),
  'civics-2025': () => import('./banks/uscis-2025.json'),
};
const cache = new Map<string, OfficialContent>();

export async function loadOfficialContent(examVersionId: string): Promise<OfficialContent> {
  const hit = cache.get(examVersionId);
  if (hit) return hit;
  const load = loaders[examVersionId];
  if (!load) throw new Error(`Versión de examen sin banco: ${examVersionId}`);
  const built = buildOfficialContent((await load()).default as OfficialBank);
  cache.set(examVersionId, built);
  return built;
}

/** Activa el banco de una versión (o el DEMO si es null). Es idempotente. */
export async function activateExamVersion(examVersionId: string | null): Promise<void> {
  await ensureOfficials();
  if (examVersionId === activeExamId && (examVersionId !== null || contentEpoch > 0)) return;
  activateContent(examVersionId ? await loadOfficialContent(examVersionId) : null);
}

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

/**
 * Versión que corresponde a un perfil: la que sale de la fecha de presentación o, si no la hay, la que la persona
 * eligió a mano. Nunca se asume: sin ninguna de las dos devuelve null (modo DEMO).
 */
export function examVersionForProfile(p: {
  examChoice: string;
  examFiledDate: string | null;
  examVersionId?: string | null;
}): ExamVersion | null {
  if (p.examChoice === 'date' && p.examFiledDate) return examVersionForFiledDate(p.examFiledDate);
  return examVersions.find((v) => v.id === p.examVersionId) ?? null;
}
