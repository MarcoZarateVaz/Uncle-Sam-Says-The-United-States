// Validación de contenido en CI (S11, S52): esquemas, referencias, coherencia y etiquetado de demo.
// Uso: node --experimental-strip-types scripts/content-validation/validate.ts
import { readFileSync } from 'node:fs';
import { z } from 'zod';
import { CourseSchema, ExamVersionSchema, GovernmentDataSchema, QuestionSchema } from '../../src/content/schema.ts';
import { KIND_NEEDS } from '../../src/engines/learning/exercises.ts';

const root = new URL('../../src/content/', import.meta.url);
const read = (name: string): unknown => JSON.parse(readFileSync(new URL(name, root), 'utf8'));
const errors: string[] = [];
const warnings: string[] = [];
const fail = (msg: string) => errors.push(msg);

function parse<T>(label: string, schema: z.ZodType<T>, data: unknown): T | null {
  const r = schema.safeParse(data);
  if (!r.success) {
    for (const issue of r.error.issues) fail(`${label}: ${issue.path.join('.')} ${issue.message}`);
    return null;
  }
  return r.data;
}

const qFile = read('questions.demo.json') as { validationStatus: string; questions: unknown };
const questions = parse('questions', z.array(QuestionSchema), qFile.questions) ?? [];
const course = parse('course', CourseSchema, read('course.demo.json'));
const gov = parse('government', GovernmentDataSchema, read('government.json'));
const exams =
  parse(
    'exam-versions',
    z.array(ExamVersionSchema),
    (read('exam-versions.json') as { examVersions: unknown }).examVersions,
  ) ?? [];

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .trim();

// Preguntas
const qIds = new Set<string>();
for (const q of questions) {
  if (qIds.has(q.id)) fail(`pregunta duplicada: ${q.id}`);
  qIds.add(q.id);
  const answers = new Set(q.concepts.flatMap((c) => [c.official, ...c.variants]).map(norm));
  for (const d of q.distractors)
    if (answers.has(norm(d))) fail(`${q.id}: el distractor «${d}» es una respuesta válida`);
  if (!q.dynamicAnswer && q.concepts.length < q.requiredAnswerCount)
    fail(`${q.id}: pide ${q.requiredAnswerCount} respuestas y solo tiene ${q.concepts.length} conceptos`);
  const conceptIds = q.concepts.map((c) => c.id);
  if (new Set(conceptIds).size !== conceptIds.length) fail(`${q.id}: conceptos repetidos`);
  if (q.validationStatus === 'verified' && (!q.source.url || !q.lastVerifiedAt))
    fail(`${q.id}: verificada sin fuente ni fecha`);
  if (q.origin === 'official' && q.validationStatus === 'demo')
    fail(`${q.id}: una pregunta de demostración no puede declararse oficial`);
  for (const [loc, tr] of Object.entries(q.translations))
    if (tr.status === 'machine') warnings.push(`${q.id}: traducción ${loc} pendiente de revisión humana`);
}
if (questions.some((q) => q.validationStatus === 'demo') && qFile.validationStatus !== 'demo')
  fail('el banco contiene preguntas demo pero no está marcado como demo');

// Curso
if (course) {
  const ids = new Set<string>();
  const check = (id: string) => {
    if (ids.has(id)) fail(`id repetido en el curso: ${id}`);
    ids.add(id);
  };
  const byId = new Map(questions.map((q) => [q.id, q]));
  for (const s of course.sections) {
    check(s.id);
    for (const u of s.units) {
      check(u.id);
      for (const l of u.lessons) {
        check(l.id);
        const qs = l.questionIds.map((id) => byId.get(id));
        l.questionIds.forEach((id, i) => {
          if (!qs[i]) fail(`${l.id}: pregunta inexistente ${id}`);
        });
        const supported = new Set(qs.flatMap((q) => q?.compatibleExerciseTypes ?? []));
        // Un formato de audio se apoya en su versión escrita (KIND_NEEDS): basta con que la pregunta admita esa.
        for (const t of l.exerciseTypes) {
          const base = t in KIND_NEEDS ? KIND_NEEDS[t as keyof typeof KIND_NEEDS].fallback : t;
          if (!supported.has(base)) fail(`${l.id}: ningún contenido admite el formato ${t}`);
        }
      }
    }
  }
  if (questions.some((q) => q.validationStatus === 'demo') && course.validationStatus === 'verified')
    fail('curso verificado con preguntas demo');
}

// Gobierno: nunca nombres sin verificar (S13)
if (gov) {
  const ids = gov.states.map((s) => s.id);
  if (new Set(ids).size !== ids.length) fail('estados duplicados');
  if (gov.states.length !== 51) fail(`se esperan 50 estados + DC, hay ${gov.states.length}`);
  for (const s of gov.states) {
    if (s.validationStatus !== 'verified' && (s.governor || s.senators.length))
      fail(`${s.id}: nombres de funcionarios sin verificar`);
    if (s.jurisdictionType === 'district' && s.senators.length) fail(`${s.id}: un distrito no tiene senadores`);
  }
}

// Versiones de examen: rangos sin solapamiento
const ranges = exams
  .map((e) => [e.appliesTo.filedFrom ?? '0000-00-00', e.appliesTo.filedBefore ?? '9999-99-99', e.id] as const)
  .sort();
for (let i = 1; i < ranges.length; i++) {
  const prev = ranges[i - 1]!;
  const cur = ranges[i]!;
  if (cur[0] < prev[1]) fail(`versiones de examen solapadas: ${prev[2]} y ${cur[2]}`);
}

console.log(
  `Contenido: ${questions.length} preguntas, ${course?.sections.length ?? 0} secciones, ${gov?.states.length ?? 0} jurisdicciones, ${exams.length} versiones de examen.`,
);
if (qFile.validationStatus === 'demo')
  console.log('Aviso: el banco es de DEMOSTRACIÓN y la app lo indica en pantalla.');
console.log(`${warnings.length} avisos (traducciones automáticas pendientes de revisión).`);
if (errors.length) {
  console.error(`${errors.length} errores:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('Validación de contenido: OK');
