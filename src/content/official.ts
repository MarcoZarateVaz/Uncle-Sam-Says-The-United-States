import { evaluate } from '../engines/assessment/evaluate.ts';
import type { Course, Lesson, Question } from './schema.ts';

/**
 * Bancos oficiales de USCIS (2008 y 2025) → contenido de la app.
 * El JSON de `banks/` solo contiene lo que dice el documento oficial. Aquí se derivan, aparte del texto oficial:
 * conceptos de respuesta, distractores, títulos de sección y lecciones. Las traducciones no se inventan:
 * quedan vacías hasta que existan y se revisen (S10, S11).
 */

export interface OfficialAnswer {
  text: string;
  accepted: string[];
  fromNote?: boolean;
}
export interface OfficialQuestion {
  id: string;
  number: number;
  examVersionId: string;
  section: string;
  subsection: string;
  text: string;
  answers: OfficialAnswer[];
  requiredAnswerCount: number;
  study6520: boolean;
  answerSource: 'fixed' | 'profile' | 'testupdates';
  dynamicAnswer: 'senator' | 'representative' | 'governor' | 'state_capital' | null;
  officialNotes: string[];
  notes: string[];
  validationStatus: 'verified' | 'pending';
}
export interface OfficialBank {
  examVersionId: string;
  versionKey: '2008' | '2025';
  questionCount: number;
  rules: { asked: number; passAt: number; asked6520: number; passAt6520: number };
  source: {
    id: string;
    document: string;
    file: string;
    studyUrl: string;
    updatesUrl: string;
    provenance: string;
    verifiedAt: string;
    verifiedNote: string;
  };
  questions: OfficialQuestion[];
}

export interface OfficialContent {
  bank: OfficialBank;
  questions: Question[];
  course: Course;
}

const SECTION_TITLES: Record<string, Record<'en' | 'es' | 'zh' | 'tl' | 'vi', string>> = {
  'A: Principles of American Democracy': {
    en: 'Principles of American Democracy',
    es: 'Principios de la democracia estadounidense',
    zh: '美国民主原则',
    tl: 'Mga Prinsipyo ng Demokrasyang Amerikano',
    vi: 'Các nguyên tắc dân chủ Hoa Kỳ',
  },
  'A: Principles of American Government': {
    en: 'Principles of American Government',
    es: 'Principios del gobierno estadounidense',
    zh: '美国政府原则',
    tl: 'Mga Prinsipyo ng Pamahalaang Amerikano',
    vi: 'Các nguyên tắc của chính phủ Hoa Kỳ',
  },
  'B: System of Government': {
    en: 'System of Government',
    es: 'Sistema de gobierno',
    zh: '政府体系',
    tl: 'Sistema ng Pamahalaan',
    vi: 'Hệ thống chính phủ',
  },
  'C: Rights and Responsibilities': {
    en: 'Rights and Responsibilities',
    es: 'Derechos y responsabilidades',
    zh: '权利与责任',
    tl: 'Mga Karapatan at Responsibilidad',
    vi: 'Quyền và trách nhiệm',
  },
  'A: Colonial Period and Independence': {
    en: 'Colonial Period and Independence',
    es: 'Época colonial e independencia',
    zh: '殖民时期与独立',
    tl: 'Panahon ng Kolonya at Kalayaan',
    vi: 'Thời kỳ thuộc địa và độc lập',
  },
  'B: 1800s': { en: '1800s', es: 'Siglo XIX', zh: '19世纪', tl: 'Ika-19 na siglo', vi: 'Thế kỷ 19' },
  'C: Recent American History and Other Important Historical Information': {
    en: 'Recent American History',
    es: 'Historia reciente de EE. UU.',
    zh: '美国近代史',
    tl: 'Kamakailang Kasaysayan ng Amerika',
    vi: 'Lịch sử Hoa Kỳ gần đây',
  },
  'A: Geography': { en: 'Geography', es: 'Geografía', zh: '地理', tl: 'Heograpiya', vi: 'Địa lý' },
  'B: Symbols': { en: 'Symbols', es: 'Símbolos', zh: '象征', tl: 'Mga Simbolo', vi: 'Biểu tượng' },
  'C: Holidays': { en: 'Holidays', es: 'Días festivos', zh: '节日', tl: 'Mga Pista Opisyal', vi: 'Ngày lễ' },
  'A: Symbols': { en: 'Symbols', es: 'Símbolos', zh: '象征', tl: 'Mga Simbolo', vi: 'Biểu tượng' },
  'B: Holidays': { en: 'Holidays', es: 'Días festivos', zh: '节日', tl: 'Mga Pista Opisyal', vi: 'Ngày lễ' },
};
const LESSON_WORD = { en: 'Part', es: 'Parte', zh: '第', tl: 'Bahagi', vi: 'Phần' } as const;

/** Qué cargo federal pide una pregunta cuya respuesta cambia (USCIS: «Visit uscis.gov/citizenship/testupdates»). */
export function officialKeyFor(text: string): string | null {
  if (/political party of the President/i.test(text)) return 'president_party';
  if (/Vice President/i.test(text)) return 'vice_president';
  if (/name of the President/i.test(text)) return 'president';
  if (/Speaker of the House/i.test(text)) return 'speaker';
  if (/Chief Justice/i.test(text)) return 'chief_justice';
  if (/How many (justices|seats)/i.test(text)) return 'justice_count';
  return null;
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** FNV-1a: orden estable de los distractores sin depender de Math.random. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Una respuesta que nunca pide variar con el perfil ni con las elecciones: se puede calificar. */
export function isGradable(q: Pick<Question, 'answerSource' | 'concepts' | 'dynamicAnswer'>): boolean {
  return q.answerSource === 'fixed' && q.concepts.length > 0 && !q.dynamicAnswer;
}

function buildQuestion(o: OfficialQuestion, bank: OfficialBank): Question {
  const fixed = o.answerSource === 'fixed';
  const concepts = fixed
    ? o.answers.map((a, i) => ({
        id: `concept.${bank.versionKey}.${String(o.number).padStart(3, '0')}.${i + 1}`,
        official: a.fromNote ? (a.accepted[0] as string) : a.text,
        variants: a.accepted.filter((v) => v !== (a.fromNote ? a.accepted[0] : a.text)),
      }))
    : [];
  const officialKey = o.answerSource === 'testupdates' ? officialKeyFor(o.text) : null;
  const compat: Question['compatibleExerciseTypes'] = fixed
    ? ['multiple_choice', 'true_false', 'written_answer', 'word_order', 'fill_blank']
    : officialKey
      ? ['multiple_choice', 'true_false', 'written_answer']
      : ['written_answer'];
  if (fixed && o.requiredAnswerCount >= 2 && concepts.length > o.requiredAnswerCount) compat.push('multi_select');
  return {
    id: `q.${bank.versionKey}.${String(o.number).padStart(3, '0')}`,
    officialId: o.id,
    examVersionIds: [bank.examVersionId],
    origin: 'official',
    category: o.section,
    subcategory: o.subsection,
    text: o.text,
    translations: {},
    requiredAnswerCount: o.requiredAnswerCount,
    concepts,
    dynamicAnswer: o.dynamicAnswer,
    distractors: [],
    explanation: null,
    keywords: [],
    difficulty: 2,
    source: { id: bank.source.id, url: bank.source.studyUrl },
    lastVerifiedAt: bank.source.verifiedAt,
    validationStatus: o.validationStatus,
    compatibleExerciseTypes: compat,
    study6520: o.study6520,
    answerSource: o.answerSource,
    officialKey,
  };
}

/**
 * Distractores derivados de otras respuestas del mismo banco (no se copian del documento oficial).
 * Se descarta cualquiera que coincida o se solape con una respuesta válida de la pregunta.
 */
function addDistractors(qs: Question[]): void {
  const pool = qs
    .filter((q) => q.answerSource === 'fixed')
    .flatMap((q) =>
      q.concepts
        .filter((c) => c.official.length <= 48 && !/[[\]]/.test(c.official))
        .map((c) => ({ q: q.id, category: q.category, text: c.official })),
    );
  for (const q of qs) {
    if (q.answerSource !== 'fixed') continue;
    const valid = q.concepts.flatMap((c) => [c.official, ...c.variants]).map(norm);
    const clash = (t: string) => {
      const n = norm(t);
      return !n || valid.some((v) => v === n || v.includes(n) || n.includes(v));
    };
    const seen = new Set<string>();
    const cands = pool
      .filter((p) => p.q !== q.id)
      .filter((p) => {
        const n = norm(p.text);
        if (seen.has(n) || clash(p.text)) return false;
        seen.add(n);
        return true;
      })
      .sort((a, b) => {
        const same = Number(b.category === q.category) - Number(a.category === q.category);
        return same || hash(q.id + a.text) - hash(q.id + b.text);
      });
    // Se comprueba con el mismo evaluador que califica: el distractor no puede aceptarse como respuesta ni
    // volver ambigua una respuesta válida (p. ej. «Vice President» frente a «the President»).
    const specs = q.concepts.map((c) => ({ id: c.id, answers: [c.official, ...c.variants] }));
    const safe = (cand: string) =>
      evaluate({ policy: 'civics', answer: cand, concepts: specs, requiredCount: 1 }).outcome !== 'correct' &&
      specs.every((c) =>
        c.answers.every(
          (a) =>
            evaluate({ policy: 'civics', answer: a, concepts: specs, requiredCount: 1, knownWrong: [cand] }).outcome ===
            'correct',
        ),
      );
    const picked: string[] = [];
    for (const c of cands) {
      if (picked.length === 6) break;
      if (safe(c.text)) picked.push(c.text);
    }
    q.distractors = picked;
  }
}

const LESSON_SIZE = 4;
const LESSON_KINDS: Lesson['exerciseTypes'] = [
  'multiple_choice',
  'true_false',
  'fill_blank',
  'written_answer',
  'listen_select',
  'speak_answer',
  'listen_write',
];

function buildCourse(bank: OfficialBank, qs: Question[]): Course {
  // Las respuestas que cambian entran en las lecciones: se resuelven por fecha y, si no hay dato verificado, se saltan.
  const lessonable = qs.filter((q) => q.answerSource !== 'testupdates' || q.officialKey);
  const bySection = new Map<string, Question[]>();
  for (const q of lessonable) {
    const key = q.subcategory || q.category;
    bySection.set(key, [...(bySection.get(key) ?? []), q]);
  }
  const keys = [...bySection.keys()];
  const k = bank.versionKey;
  return {
    id: `course.official.${k}`,
    version: '1',
    contentVersion: `uscis-${k}-1`,
    targetLanguage: 'en-US',
    validationStatus: 'pending',
    sections: keys.map((key, si) => {
      const title = SECTION_TITLES[key] ?? { en: key, es: key, zh: key, tl: key, vi: key };
      const group = bySection.get(key) as Question[];
      const lessons: Lesson[] = [];
      for (let i = 0; i < group.length; i += LESSON_SIZE) {
        const chunk = group.slice(i, i + LESSON_SIZE);
        const n = i / LESSON_SIZE + 1;
        const types = LESSON_KINDS.filter((t) => {
          const base =
            { listen_select: 'multiple_choice', speak_answer: 'written_answer', listen_write: 'written_answer' }[
              t as string
            ] ?? t;
          return chunk.some((q) => q.compatibleExerciseTypes.includes(base as never));
        });
        lessons.push({
          id: `lesson.${k}.s${si + 1}.${n}`,
          title: {
            en: `${title.en} · ${LESSON_WORD.en} ${n}`,
            es: `${title.es} · ${LESSON_WORD.es} ${n}`,
            zh: `${title.zh} · ${LESSON_WORD.zh}${n}`,
            tl: `${title.tl} · ${LESSON_WORD.tl} ${n}`,
            vi: `${title.vi} · ${LESSON_WORD.vi} ${n}`,
          },
          kind: 'normal',
          targetMinutes: 4,
          questionIds: chunk.map((q) => q.id),
          exerciseTypes: types,
          exerciseCount: 6,
          stage: Math.min(8, 1 + Math.floor((si * 8) / keys.length)),
        });
      }
      return {
        id: `section.${k}.${si + 1}`,
        number: si + 1,
        title,
        isProvisional: false,
        units: [
          {
            id: `unit.${k}.${si + 1}`,
            title,
            goal: {
              en: `Learn the official answers for this part of the ${k} test.`,
              es: `Aprende las respuestas oficiales de esta parte del examen ${k}.`,
              zh: `学习${k}年版考试这一部分的官方答案。`,
              tl: `Pag-aralan ang mga opisyal na sagot sa bahaging ito ng ${k} na pagsusulit.`,
              vi: `Học các câu trả lời chính thức cho phần này của bài thi ${k}.`,
            },
            lessons,
          },
        ],
      };
    }),
  };
}

export function buildOfficialContent(bank: OfficialBank): OfficialContent {
  const questions = bank.questions.map((o) => buildQuestion(o, bank));
  addDistractors(questions);
  return { bank, questions, course: buildCourse(bank, questions) };
}
