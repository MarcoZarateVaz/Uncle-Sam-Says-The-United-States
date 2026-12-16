// Validación de contenido en CI (S11, S52): esquemas, referencias, coherencia y etiquetado de demo.
// Uso: node --experimental-strip-types scripts/content-validation/validate.ts
import { readFileSync } from 'node:fs';
import { z } from 'zod';
import { CourseSchema, ExamVersionSchema, GovernmentDataSchema, QuestionSchema } from '../../src/content/schema.ts';
import { KIND_NEEDS } from '../../src/engines/learning/exercises.ts';
import type { OfficialsData } from '../../src/content/officials.ts';
import { termsOn } from '../../src/content/officials.ts';
import { evaluate } from '../../src/engines/assessment/evaluate.ts';
import { buildOfficialContent, type OfficialBank } from '../../src/content/official.ts';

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

// Bancos oficiales de USCIS (2008 y 2025): identificadores únicos, marca 65/20, respuestas y curso derivado.
const BANKS: { file: string; count: number; exam: string }[] = [
  { file: 'banks/uscis-2008.json', count: 100, exam: 'civics-2008' },
  { file: 'banks/uscis-2025.json', count: 128, exam: 'civics-2025' },
];
const officialSummary: string[] = [];
for (const b of BANKS) {
  const bank = read(b.file) as OfficialBank;
  const tag = `banco ${bank.versionKey}`;
  if (bank.examVersionId !== b.exam) fail(`${tag}: versión ${bank.examVersionId}, se esperaba ${b.exam}`);
  if (bank.questions.length !== b.count) fail(`${tag}: ${bank.questions.length} preguntas, se esperaban ${b.count}`);
  const ids = new Set(bank.questions.map((q) => q.id));
  if (ids.size !== bank.questions.length) fail(`${tag}: identificadores oficiales repetidos`);
  bank.questions.forEach((q, i) => {
    if (q.number !== i + 1) fail(`${tag}: la pregunta ${i + 1} tiene número ${q.number}`);
    if (!q.id.startsWith(`${bank.versionKey}-`)) fail(`${tag}: ${q.id} no pertenece a esta versión`);
    if (q.answerSource === 'fixed') {
      if (q.answers.length < q.requiredAnswerCount)
        fail(`${q.id}: pide ${q.requiredAnswerCount} y hay ${q.answers.length}`);
      if (q.validationStatus !== 'verified') fail(`${q.id}: respuesta fija sin verificar`);
    } else {
      if (q.answers.length) fail(`${q.id}: una respuesta variable no puede llevar lista fija`);
      if (q.validationStatus !== 'pending') fail(`${q.id}: respuesta variable marcada como verificada`);
    }
  });
  const star = bank.questions.filter((q) => q.study6520).length;
  if (star !== 20) fail(`${tag}: ${star} preguntas 65/20, se esperaban 20`);
  if (!bank.source.verifiedAt || !bank.source.studyUrl) fail(`${tag}: falta fuente o fecha de verificación`);
  const exam = exams.find((e) => e.id === bank.examVersionId);
  if (!exam?.rules) fail(`${tag}: la versión de examen no declara reglas`);
  else if (exam.questionCount !== bank.questionCount) fail(`${tag}: recuento distinto en exam-versions.json`);

  const built = buildOfficialContent(bank);
  const qs = parse(`${tag} preguntas`, z.array(QuestionSchema), built.questions) ?? [];
  const crs = parse(`${tag} curso`, CourseSchema, built.course);
  const byId = new Map(qs.map((q) => [q.id, q]));
  for (const q of qs) {
    if (q.origin !== 'official' || q.examVersionIds.join() !== bank.examVersionId)
      fail(`${q.id}: origen o versión incorrectos`);
    for (const c of q.concepts) {
      // Cada respuesta oficial debe calificarse como correcta y no con otro concepto a la vez.
      const hit = evaluate({
        policy: 'civics',
        answer: c.official,
        concepts: q.concepts.map((x) => ({ id: x.id, answers: [x.official, ...x.variants] })),
        requiredCount: 1,
        knownWrong: q.distractors,
      });
      if (hit.outcome !== 'correct')
        fail(`${q.id}: la respuesta oficial «${c.official}» no se califica como correcta (${hit.outcome})`);
      else if (q.requiredAnswerCount > 1 && hit.matchedConceptIds.join() !== c.id)
        fail(`${q.id}: «${c.official}» cuenta como más de una respuesta (${hit.matchedConceptIds.join(', ')})`);
    }
    for (const d of q.distractors) {
      const hit = evaluate({
        policy: 'civics',
        answer: d,
        concepts: q.concepts.map((x) => ({ id: x.id, answers: [x.official, ...x.variants] })),
        requiredCount: 1,
      });
      if (hit.outcome === 'correct') fail(`${q.id}: el distractor «${d}» se califica como correcto`);
    }
  }
  const used = new Set<string>();
  for (const s of crs?.sections ?? [])
    for (const u of s.units)
      for (const l of u.lessons)
        for (const id of l.questionIds) {
          used.add(id);
          const q = byId.get(id);
          if (!q) fail(`${l.id}: pregunta inexistente ${id}`);
          else if (q.answerSource === 'testupdates' && !q.officialKey)
            fail(`${l.id}: contiene una respuesta variable sin cargo asociado (${id})`);
        }
  const missing = qs.filter((q) => !used.has(q.id));
  if (missing.length) fail(`${tag}: preguntas fuera de las lecciones: ${missing.map((q) => q.id).join(', ')}`);
  officialSummary.push(
    `${bank.versionKey}: ${bank.questions.length} preguntas, ${star} marcadas 65/20, ${bank.questions.filter((q) => q.answerSource !== 'fixed').length} sin calificar (variables o locales)`,
  );
}

// Cargos y datos por estado (officials.json): fuentes, fechas, solapes y cobertura. Sin representantes de la Cámara.
const off = read('officials.json') as OfficialsData;
type Terms = OfficialsData['federal'][string]['terms'];
const checkTerms = (label: string, terms: Terms) => {
  for (const t of terms) {
    for (const src of t.sources) if (!(src in off.sources)) fail(`${label}: fuente desconocida ${src}`);
    if (t.status === 'verified' && new Set(t.sources).size < 2)
      fail(`${label}: «${t.name}» verificado con menos de dos fuentes`);
    if (t.startsOn && t.endsOn && t.startsOn >= t.endsOn) fail(`${label}: «${t.name}» termina antes de empezar`);
    if (t.startBasis === 'rule' && !t.startUncertain)
      fail(`${label}: «${t.name}» tiene fecha estimada sin margen de incertidumbre`);
  }
  // Nunca dos titulares verificados a la vez para el mismo cargo (en fechas fuera de los márgenes inciertos).
  for (const date of ['2026-12-16', '2027-01-02', '2027-01-04', '2027-02-01', '2029-01-19', '2029-01-21'])
    if (termsOn(terms, date, 0).length > 1) fail(`${label}: dos mandatos verificados a la vez el ${date}`);
};
for (const key of ['president', 'vice_president', 'speaker', 'chief_justice', 'justice_count', 'president_party']) {
  const f = off.federal[key];
  if (!f) fail(`officials: falta el cargo federal ${key}`);
  else checkTerms(`federal.${key}`, f.terms);
}
const stateIds = new Set(gov?.states.map((s) => s.id));
for (const id of stateIds) if (!(id in off.states)) fail(`officials: falta ${id}`);
for (const [id, st] of Object.entries(off.states)) {
  if (!stateIds.has(id)) fail(`officials: estado desconocido ${id}`);
  if (id === 'DC') continue;
  if (st.capital?.status !== 'verified') fail(`${id}: capital sin verificar`);
  if (st.senators.length !== 2) fail(`${id}: se esperaban 2 escaños, hay ${st.senators.length}`);
  checkTerms(`${id}.gobernador`, st.governors);
  st.senators.forEach((seat, i) => checkTerms(`${id}.senador${i + 1}`, seat));
  if (!termsOn(st.governors, '2026-12-16', off.uncertainDays).length) fail(`${id}: sin gobernador verificado hoy`);
}
const offPending = Object.values(off.states)
  .flatMap((s) => [...s.governors, ...s.senators.flat()])
  .filter((t) => t.status !== 'verified');
officialSummary.push(
  `cargos: ${Object.keys(off.states).length} jurisdicciones, ${Object.keys(off.sources).length} fuentes, ${offPending.length} mandatos pendientes (${offPending.map((t) => t.name).join(', ')})`,
);

console.log(
  `Contenido: ${questions.length} preguntas, ${course?.sections.length ?? 0} secciones, ${gov?.states.length ?? 0} jurisdicciones, ${exams.length} versiones de examen.`,
);
for (const l of officialSummary) console.log(`Oficial ${l}`);
if (qFile.validationStatus === 'demo')
  console.log('Aviso: el banco es de DEMOSTRACIÓN y la app lo indica en pantalla.');
console.log(`${warnings.length} avisos (traducciones automáticas pendientes de revisión).`);
if (errors.length) {
  console.error(`${errors.length} errores:\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('Validación de contenido: OK');
